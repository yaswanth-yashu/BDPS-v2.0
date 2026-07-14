# Vyomanta LMS Backend: Directory Structure & Orchestration Documentation

This directory contains the headless **Frappe LMS backend** orchestration scripts, database backup snapshots, patches, and deployment configurations for both local container execution and production cloud environments.

---

## 1. Directory Structure & Key Files

The following files constitute the essential runtime structure of the backend. All auxiliary inspection and search scripts have been identified as unnecessary and can be removed via [clean_backend.py](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/clean_backend.py).

### 🛠️ Container & Start Orchestrators
*   **[Dockerfile](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/Dockerfile)**: Standard Dockerfile used locally via Docker Compose to initialize the Frappe Bench workspace, install payments/LMS dependencies at build time, run compiler patches, and copy start commands.
*   **[Dockerfile.render](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/Dockerfile.render)**: Specialized Dockerfile designed for memory-optimized production cloud deployments on Render.
*   **[init.sh](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/init.sh)**: Shell script executed by the local Docker container on start. Handles waiting for TiDB, restoring the SQL database, configuring multi-tenant CORS settings, patching models, seeding data, and starting the Python queue workers and Bench server.
*   **[init-render-web.sh](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/init-render-web.sh)**: Cloud-optimized start script. It handles local Redis setup, immediately spawns a dummy server to satisfy Render's port checks, verifies connection to the remote database, runs migrations, and starts the web services.

### 💾 Data & DB Snapshots
*   **[backup.sql](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/backup.sql)**: Complete database snapshot. Includes definitions and data rows for all core LMS tables/views (such as courses, lessons, users, sessions, and batches) that are automatically restored during local container startup.
*   **[seed_resources.js](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/seed_resources.js)**: Node.js seeder script that imports global PDF counseling resource data from root CSV directories into the `pdf_resources_db` database on local TiDB.

### 🔧 Custom Patches & Fixes
*   **[patch_schemas.py](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/patch_schemas.py)**: Patches standard LMS schema fields (e.g. adding unique constraints or resizing metadata lengths) during the build phase.
*   **[patch_statement_time.py](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/patch_statement_time.py)**: Bypasses standard MySQL query modifiers that fail under TiDB syntax rules.
*   **[patch_api.py](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/patch_api.py)**: Connects and registers custom whitelist authentication endpoints, login overrides, and integrations.

### 🐍 Services & User Bootstrappers
*   **[queue_worker.py](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/queue_worker.py)**: Python background consumer that polls the job queue, extracts text page-by-page from uploaded PDF documents, calls the Gemini Embedding API, and inserts vector segments into the database.
*   **[create_students.py](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/create_students.py)**: Automatically provisions initial test user accounts (students, instructors, and administrators) on first container startup.
*   **[grant_question_perm.py](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/grant_question_perm.py)**: Grants required execution permissions on LMS quiz and submission tables.
*   **[add_workspace_sidebar.py](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/add_workspace_sidebar.py)**: Adds sidebar configurations inside the Frappe desk workspace.
*   **[dummy_server.py](file:///e:/vyomantha/bdps%20instute/Vyomanta/backend/dummy_server.py)**: Basic HTTP listener used on Render to immediately answer health checks during long initialization phases.

---

## 2. In-Memory & File Cleanup
If there are any left-over search and test scripts (e.g. files starting with `inspect_`, `read_`, `search_`, or `test_`), they can be automatically deleted by running:
```bash
python backend/clean_backend.py
```
This keeps the workspace tidy and reduces deployment package sizes.
