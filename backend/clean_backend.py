import os
import shutil

# Files and folders to keep in the backend folder
KEEP_FILES = {
    "Dockerfile",
    "Dockerfile.render",
    "init.sh",
    "init-render-web.sh",
    "patch_schemas.py",
    "patch_statement_time.py",
    "patch_api.py",
    "dummy_server.py",
    "create_students.py",
    "grant_question_perm.py",
    "add_workspace_sidebar.py",
    "queue_worker.py",
    "seed_resources.js",
    "backup.sql",
    ".env",
    ".env.backend.example",
    ".env.production",
    "README.md",
    "lms_backend_architecture.md",
    "hosting_and_wrapping_guide.md",
    "clean_backend.py"  # Keep this script itself while running
}

def clean_backend():
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    print(f"Cleaning unnecessary files in: {backend_dir}")
    
    deleted_count = 0
    errors_count = 0
    
    for item in os.listdir(backend_dir):
        item_path = os.path.join(backend_dir, item)
        
        # Skip files in the keep list
        if item in KEEP_FILES:
            continue
            
        # Skip internal python cache
        if item == "__pycache__":
            continue
            
        try:
            if os.path.isdir(item_path):
                shutil.rmtree(item_path)
                print(f"[DELETED FOLDER] {item}")
            else:
                os.remove(item_path)
                print(f"[DELETED FILE] {item}")
            deleted_count += 1
        except Exception as e:
            print(f"[ERROR] Could not delete {item}: {e}")
            errors_count += 1
            
    print(f"\nCleanup finished. Deleted {deleted_count} items. Errors: {errors_count}")

if __name__ == "__main__":
    clean_backend()
