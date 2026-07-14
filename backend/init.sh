#!/bin/bash

# Exit immediately if any command fails
set -e

if [ -d "/home/frappe/frappe-bench/apps/frappe" ]; then
    echo "Bench already exists, starting bench..."
    cd frappe-bench

    # Install queue worker and cloning dependencies immediately
    ./env/bin/pip install pypdf boto3 pymysql python-Levenshtein || true
    ./env/bin/pip cache purge || true

    # Update common site config with DB host, port and redis hosts on restart
    if [ -f "sites/common_site_config.json" ]; then
        echo "Updating common site configuration on restart..."
        python3 -c "
import json, os
path = 'sites/common_site_config.json'
with open(path, 'r') as f:
    config = json.load(f)
config['redis_cache'] = 'redis://redis:6379'
config['redis_queue'] = 'redis://redis:6379'
config['redis_socketio'] = 'redis://redis:6379'
config['db_host'] = os.environ.get('DB_HOST', 'mariadb')
config['db_port'] = int(os.environ.get('DB_PORT', 3306))
config['allow_cors'] = os.environ.get('FRONTEND_URL', 'http://localhost:3000')
config['ignore_csrf'] = 1
with open(path, 'w') as f:
    json.dump(config, f, indent=1)
"
    fi
    
    # Update site config with DB host and port on restart if configured
    if [ -f "sites/lms.localhost/site_config.json" ]; then
        echo "Updating site configuration on restart..."
        python3 -c "
import json, os
path = 'sites/lms.localhost/site_config.json'
with open(path, 'r') as f:
    config = json.load(f)
config['db_host'] = os.environ.get('DB_HOST', 'mariadb')
config['db_port'] = int(os.environ.get('DB_PORT', 3306))
if os.environ.get('DB_NAME'):
    config['db_name'] = os.environ.get('DB_NAME')
if os.environ.get('DB_USER'):
    config['db_user'] = os.environ.get('DB_USER')
if os.environ.get('DB_PASSWORD'):
    config['db_password'] = os.environ.get('DB_PASSWORD')
with open(path, 'w') as f:
    json.dump(config, f, indent=1)
"
    elif [ -n "$DB_HOST" ] && [ "$DB_HOST" != "mariadb" ] && [ "$DB_HOST" != "tidb" ] && [ "$DB_HOST" != "127.0.0.1" ]; then
        echo "Updating site lms.localhost configuration with remote TiDB database details..."
        mkdir -p sites/lms.localhost
        cat <<EOF > sites/lms.localhost/site_config.json
{
 "db_host": "$DB_HOST",
 "db_port": $DB_PORT,
 "db_name": "$DB_NAME",
 "db_password": "$DB_PASSWORD",
 "db_type": "mariadb",
 "db_user": "$DB_USER",
 "db_ssl_ca": "/etc/ssl/certs/ca-certificates.crt",
 "encryption_key": "8kAnz-VWclIhMghrU8g_39K2setlLtLR_9PJL1BjRxY=",
 "allow_cors": "http://localhost:3000",
 "session_cookie_samesite": "None"
}
EOF
        bench use lms.localhost
    fi

    # For local database setups, ensure database and user exist on restart
    USE_REMOTE_DB=0
    if [ -n "$DB_HOST" ] && [ "$DB_HOST" != "mariadb" ] && [ "$DB_HOST" != "tidb" ] && [ "$DB_HOST" != "127.0.0.1" ]; then
        USE_REMOTE_DB=1
    fi

    if [ "$USE_REMOTE_DB" -eq 0 ]; then
        TARGET_HOST=${DB_HOST:-mariadb}
        TARGET_PORT=${DB_PORT:-3306}
        echo "Waiting for local database at $TARGET_HOST:$TARGET_PORT to be ready..."
        python3 -c "
import socket
import time
while True:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(1)
            s.connect(('$TARGET_HOST', $TARGET_PORT))
            print('Database is up!')
            break
    except Exception:
        print('Waiting for database to start...')
        time.sleep(2)
"
        
        if [ "$TARGET_HOST" = "tidb" ]; then
            echo "Initializing root password in local TiDB container on restart..."
            mysql -h tidb -P 4000 -u root --password="" -e "ALTER USER 'root'@'%' IDENTIFIED BY '123';" || true
        fi

        echo "Disabling ONLY_FULL_GROUP_BY sql_mode in local database on restart..."
        mysql -h "$TARGET_HOST" -P "$TARGET_PORT" -u root -p123 -e "SET GLOBAL sql_mode = 'NO_ENGINE_SUBSTITUTION';" || true

        echo "Ensuring site database and user exist in local container on restart..."
        mysql -h "$TARGET_HOST" -P "$TARGET_PORT" -u root -p123 -e "
            CREATE DATABASE IF NOT EXISTS \`${DB_NAME:-frappe_db}\`;
            CREATE USER IF NOT EXISTS '${DB_USER:-lms_user}'@'%' IDENTIFIED BY '${DB_PASSWORD:-123}';
            GRANT ALL PRIVILEGES ON \`${DB_NAME:-frappe_db}\`.* TO '${DB_USER:-lms_user}'@'%';
            FLUSH PRIVILEGES;
        " || true

        # Count the number of tables in the local database to detect empty or partial setups
        TABLE_COUNT=$(mysql -h "$TARGET_HOST" -P "$TARGET_PORT" -u root -p123 -Nse "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME:-frappe_db}';" 2>/dev/null || echo 0)
        echo "Found $TABLE_COUNT tables in local database ${DB_NAME:-frappe_db}."

        if [ -f "/workspace/backup.sql" ] && { [ "$TABLE_COUNT" -lt 100 ] || [ ! -d "sites/lms.localhost" ]; }; then
            echo "Offline database restoration: Restoring database from local backup.sql..."
            rm -f sites/lms.localhost/.migrated
            
            # Restore database structures and data
            mysql -h "$TARGET_HOST" -P "$TARGET_PORT" -u root -p123 -e "DROP DATABASE IF EXISTS \`${DB_NAME:-frappe_db}\`; CREATE DATABASE \`${DB_NAME:-frappe_db}\`;" || true
            mysql -h "$TARGET_HOST" -P "$TARGET_PORT" -u root -p123 "${DB_NAME:-frappe_db}" < /workspace/backup.sql
            
            touch "sites/lms.localhost/.cloned"
            touch "sites/lms.localhost/.migrated"
            echo "Successfully restored database from local backup!"
            
            echo "Configuring site..."
            bench --site lms.localhost set-config developer_mode 1
            bench --site lms.localhost set-config allow_cors "http://localhost:3000"
            bench --site lms.localhost clear-cache
            
        elif [ "$TABLE_COUNT" -lt 100 ] || [ ! -d "sites/lms.localhost" ]; then
            echo "Frappe schema or site folder not found/incomplete in local database. Restoring site..."
            
            # Always run new-site first to ensure the site folder and configurations exist on the filesystem
            echo "Creating site folder and baseline schemas..."
            rm -f sites/lms.localhost/.migrated
            
            # Use root to clean out the database if there are partial tables
            mysql -h "$TARGET_HOST" -P "$TARGET_PORT" -u root -p123 -e "DROP DATABASE IF EXISTS \`${DB_NAME:-frappe_db}\`; CREATE DATABASE \`${DB_NAME:-frappe_db}\`;" || true
            
            bench new-site lms.localhost \
              --force \
              --db-host ${DB_HOST:-tidb} \
              --db-port ${DB_PORT:-4000} \
              --db-name ${DB_NAME:-frappe_db} \
              --db-user ${DB_USER:-lms_user} \
              --db-password ${DB_PASSWORD:-123} \
              --mariadb-root-username root \
              --mariadb-root-password 123 \
              --admin-password admin \
              --no-mariadb-socket

            bench --site lms.localhost install-app payments || true
            bench --site lms.localhost install-app lms || true

            CLONE_SUCCESS=0
            if [ -f "/workspace/.env" ]; then
                echo "Attempting to clone schema and data from TiDB Cloud using clone_db.py..."
                if /home/frappe/frappe-bench/env/bin/python /workspace/clone_db.py; then
                    CLONE_SUCCESS=1
                    echo "Successfully cloned TiDB Cloud schema and data!"
                    touch "sites/lms.localhost/.cloned"
                else
                    echo "Cloning script failed. Continuing with fresh site schemas."
                fi
            fi

            echo "Configuring site..."
            bench --site lms.localhost set-config developer_mode 1
            bench --site lms.localhost set-config allow_cors "http://localhost:3000"
            bench --site lms.localhost clear-cache
        fi

        # If the site folder exists and database has tables, but was never successfully cloned, clone it now
        if [ ! -f "sites/lms.localhost/.cloned" ] && [ -f "/workspace/.env" ]; then
            echo "Database has not been successfully cloned yet. Running clone_db.py to restore data..."
            if /home/frappe/frappe-bench/env/bin/python /workspace/clone_db.py; then
                touch "sites/lms.localhost/.cloned"
                echo "Successfully cloned TiDB Cloud schema and data on startup!"
                echo "Clearing site cache to load cloned DocTypes..."
                bench --site lms.localhost clear-cache || true
            else
                echo "Cloning script failed on startup."
            fi
        fi
    fi
    
    # Run patches on start to ensure latest updates
    python3 /workspace/patch_schemas.py || true
    python3 /workspace/patch_statement_time.py || true
    python3 /workspace/patch_api.py || true
    
    # Clear site cache on every startup to ensure metadata is fresh
    bench --site lms.localhost clear-cache || true
    
    # Check if migration has already been completed once
    MIGRATE_LOCK="sites/lms.localhost/.migrated"
    if [ ! -f "$MIGRATE_LOCK" ]; then
        echo "First time database connection setup: Running database migrations to sync schemas..."
        bench --site lms.localhost migrate
        
        echo "Bootstrapping student and admin users..."
        bench --site lms.localhost execute "exec(open('/workspace/create_students.py').read())"
        bench --site lms.localhost execute "exec(open('/workspace/grant_question_perm.py').read())"
        bench --site lms.localhost execute "exec(open('/workspace/add_workspace_sidebar.py').read())"
        
        # Create lock file after successful completion
        touch "$MIGRATE_LOCK"
        echo "Migration and seeding locked. Future restarts will bypass this step."
    else
        echo "Database has already been migrated. Skipping bench migrate."
    fi

    # Set lms.localhost as default site to handle multi-tenant proxy routing
    bench use lms.localhost || true

    echo "Running custom user fields registration..."
    bench --site lms.localhost execute "exec(open('/workspace/add_user_fields.py').read())" || true

    # Restore Procfile web service to default (no host arguments, only port)
    sed -i 's/bench serve.*/bench serve --port 8000/g' ./Procfile
    
    # Consolidate background workers to run in a single process (saves ~160MB+ RAM)
    if grep -q "worker_" ./Procfile; then
        sed -i '/worker_/d' ./Procfile
        echo "worker: bench worker --queue short,default,long" >> ./Procfile
    fi
    
    # Remove socketio from Procfile
    sed -i '/socketio/d' ./Procfile
    
    # Start the background queue worker (supports scaling via env var)
    CONCURRENCY=${QUEUE_WORKER_CONCURRENCY:-2}
    echo "Starting $CONCURRENCY background queue workers..."
    for i in $(seq 1 $CONCURRENCY); do
        ./env/bin/python /workspace/queue_worker.py &
    done
    
    # Rotate logs exceeding 50MB to preserve crash trail
    find logs/ sites/*/logs/ -name "*.log" -size +50M 2>/dev/null | while read -r logfile; do
        echo "Rotating large log file: $logfile"
        mv "$logfile" "$logfile.1" 2>/dev/null || true
        truncate -s 0 "$logfile" 2>/dev/null || true
    done
    
    bench start
    exit 0
fi

echo "Creating new bench..."

USE_REMOTE_DB=0
if [ -n "$DB_HOST" ] && [ "$DB_HOST" != "mariadb" ] && [ "$DB_HOST" != "tidb" ] && [ "$DB_HOST" != "127.0.0.1" ]; then
    USE_REMOTE_DB=1
fi

if [ "$USE_REMOTE_DB" -eq 1 ]; then
    echo "Using remote database: $DB_HOST. Skipping local DB readiness check."
else
    # Wait for local database container (mariadb or tidb) to be fully ready
    TARGET_HOST=${DB_HOST:-mariadb}
    TARGET_PORT=${DB_PORT:-3306}
    echo "Waiting for local database at $TARGET_HOST:$TARGET_PORT to be ready..."
    python3 -c "
import socket
import time
while True:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(1)
            s.connect(('$TARGET_HOST', $TARGET_PORT))
            print('Database is up!')
            break
    except Exception:
        print('Waiting for database to start...')
        time.sleep(2)
"
    
    # If using local tidb container, set root password to 123 on first startup
    if [ "$TARGET_HOST" = "tidb" ]; then
        echo "Initializing root password in local TiDB container..."
        mysql -h tidb -P 4000 -u root --password="" -e "ALTER USER 'root'@'%' IDENTIFIED BY '123';" || true
    fi

    if [ "$USE_REMOTE_DB" -eq 0 ]; then
        echo "Disabling ONLY_FULL_GROUP_BY sql_mode in local database..."
        mysql -h "$TARGET_HOST" -P "$TARGET_PORT" -u root -p123 -e "SET GLOBAL sql_mode = 'NO_ENGINE_SUBSTITUTION';" || true
    fi
fi


export PATH="${NVM_DIR}/versions/node/v${NODE_VERSION_DEVELOP}/bin/:${PATH}"

# Initialize the main bench framework
bench init --skip-redis-config-generation frappe-bench

cd frappe-bench

# Use containers instead of localhost for services
bench set-mariadb-host ${DB_HOST:-mariadb}
bench set-config -g db_port ${DB_PORT:-3306}
bench set-redis-cache-host redis://redis:6379
bench set-redis-queue-host redis://redis:6379
bench set-redis-socketio-host redis://redis:6379

# Set global configuration rules (applicable to all sites)
bench set-config -g allow_cors "http://localhost:3000"
bench set-config -g ignore_csrf 1

# Remove redis and watch from Procfile since Docker handles them separately
    sed -i '/redis/d' ./Procfile
    sed -i '/watch/d' ./Procfile

    # Consolidate background workers to run in a single process (saves ~160MB+ RAM)
    sed -i '/worker_/d' ./Procfile
    echo "worker: bench worker --queue short,default,long" >> ./Procfile
    
    # Remove socketio from Procfile
    sed -i '/socketio/d' ./Procfile

# Keep default bench serve --port 8000 (no host modification needed)

# --- HEADLESS APP INSTALLATION (No Frontend Node Modules/Assets) ---

echo "Cloning and registering 'payments' app (headless)..."
git clone https://github.com/frappe/payments.git apps/payments --depth 1
rm -f apps/payments/package.json
./env/bin/pip install -e ./apps/payments

echo "Cloning and registering 'lms' app (headless)..."
git clone https://github.com/frappe/lms.git apps/lms --depth 1
# Remove package.json and frontend folder to completely bypass Vue/yarn installations
rm -rf apps/lms/frontend apps/lms/package.json
./env/bin/pip install -e ./apps/lms

# Re-write sites/apps.txt cleanly with proper newlines so they don't concatenate
printf "frappe\npayments\nlms\n" > sites/apps.txt

# Run patch scripts
echo "Applying custom API, schema, and database patches..."
python3 /workspace/patch_schemas.py
python3 /workspace/patch_statement_time.py
python3 /workspace/patch_api.py

# --- DATABASE SETUP ---

USE_REMOTE_DB=0
if [ -n "$DB_HOST" ] && [ "$DB_HOST" != "mariadb" ] && [ "$DB_HOST" != "tidb" ] && [ "$DB_HOST" != "127.0.0.1" ]; then
    USE_REMOTE_DB=1
fi

if [ "$USE_REMOTE_DB" -eq 1 ]; then
    echo "Configuring site lms.localhost to connect to remote TiDB database: $DB_HOST..."
    mkdir -p sites/lms.localhost
    cat <<EOF > sites/lms.localhost/site_config.json
{
 "db_host": "$DB_HOST",
 "db_port": $DB_PORT,
 "db_name": "$DB_NAME",
 "db_password": "$DB_PASSWORD",
 "db_type": "mariadb",
 "db_user": "$DB_USER",
 "db_ssl_ca": "/etc/ssl/certs/ca-certificates.crt",
 "encryption_key": "8kAnz-VWclIhMghrU8g_39K2setlLtLR_9PJL1BjRxY=",
 "allow_cors": "http://localhost:3000",
 "session_cookie_samesite": "None"
}
EOF
    bench use lms.localhost
else
    echo "Configuring site lms.localhost to connect to local DB container: $DB_HOST..."
    bench set-mariadb-host ${DB_HOST:-mariadb}
    bench set-config -g db_port ${DB_PORT:-3306}
    
    bench new-site lms.localhost \
    --force \
    --db-name ${DB_NAME:-_lms_localhost} \
    --db-user ${DB_USER:-root} \
    --db-password ${DB_PASSWORD:-123} \
    --mariadb-root-username root \
    --mariadb-root-password 123 \
    --admin-password admin \
    --no-mariadb-socket
fi

bench --site lms.localhost install-app payments || true
bench --site lms.localhost install-app lms || true
bench --site lms.localhost set-config developer_mode 1
bench --site lms.localhost set-config allow_cors "http://localhost:3000"
bench --site lms.localhost clear-cache
bench use lms.localhost

# Run database migrations to sync schemas
bench --site lms.localhost migrate || true

# Bootstrap student and admin users
echo "Bootstrapping student and admin users..."
bench --site lms.localhost execute "exec(open('/workspace/create_students.py').read())"
bench --site lms.localhost execute "exec(open('/workspace/grant_question_perm.py').read())"
bench --site lms.localhost execute "exec(open('/workspace/add_workspace_sidebar.py').read())"

# Create lock file after successful completion
touch "sites/lms.localhost/.migrated"

# Install queue worker dependencies
./env/bin/pip install pypdf boto3 pymysql python-Levenshtein || true
./env/bin/pip cache purge || true

# Start the background queue worker (supports scaling via env var)
CONCURRENCY=${QUEUE_WORKER_CONCURRENCY:-2}
echo "Starting $CONCURRENCY background queue workers..."
for i in $(seq 1 $CONCURRENCY); do
    ./env/bin/python /workspace/queue_worker.py &
done

# Rotate logs exceeding 50MB to preserve crash trail
find logs/ sites/*/logs/ -name "*.log" -size +50M 2>/dev/null | while read -r logfile; do
    echo "Rotating large log file: $logfile"
    mv "$logfile" "$logfile.1" 2>/dev/null || true
    truncate -s 0 "$logfile" 2>/dev/null || true
done

# Wait for frontend dependencies to finish installing, then seed the resource library DB
echo "Waiting for frontend node_modules/mysql2 to be installed before database seeding..."
while [ ! -d "/frontend/node_modules/mysql2" ]; do
    sleep 5
done

echo "Seeding Resource Library database on local TiDB..."
export PATH="${NVM_DIR}/versions/node/v${NODE_VERSION_DEVELOP}/bin/:${PATH}"
node /workspace/seed_resources.js || true

# Start the headless backend server
bench start
