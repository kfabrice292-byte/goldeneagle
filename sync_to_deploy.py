import os
import shutil
import zipfile
import subprocess
import sys

src_dir = os.path.abspath('redesign')
dst_dir = os.path.abspath('goldeneagle-site-deploy')
zip_path = os.path.abspath('goldeneagle-site-deploy.zip')

ignore_extensions = {'.py', '.pyc', '.bak', '.tmp'}
ignore_dirs = {'__pycache__', '.git', '.vscode'}

print(f"Syncing from {src_dir} to {dst_dir}...")

for root, dirs, files in os.walk(src_dir):
    dirs[:] = [d for d in dirs if d not in ignore_dirs]
    rel_path = os.path.relpath(root, src_dir)
    target_root = os.path.join(dst_dir, rel_path)
    os.makedirs(target_root, exist_ok=True)
    for f in files:
        _, ext = os.path.splitext(f)
        if ext.lower() in ignore_extensions:
            continue
        s_file = os.path.join(root, f)
        d_file = os.path.join(target_root, f)
        shutil.copy2(s_file, d_file)

print("Files synced successfully!")

print(f"Creating zip file at {zip_path}...")
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(dst_dir):
        dirs[:] = [d for d in dirs if d not in ignore_dirs]
        for f in files:
            _, ext = os.path.splitext(f)
            if ext.lower() in ignore_extensions:
                continue
            full_path = os.path.join(root, f)
            arcname = os.path.relpath(full_path, dst_dir)
            zipf.write(full_path, arcname)

print(f"Zip created! Size: {os.path.getsize(zip_path) / (1024*1024):.2f} MB")
