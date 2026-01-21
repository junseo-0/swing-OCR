import subprocess
import os

with open("debug_build_frontend.txt", "w") as f:
    try:
        # Run npm install and build, verify it exists first
        # shell=True is needed for 'npm' on windows as it's a batch file
        result = subprocess.run("cd frontend && npm install && npm run build", shell=True, capture_output=True, text=True)
        f.write(f"STDOUT:\n{result.stdout}\n")
        f.write(f"STDERR:\n{result.stderr}\n")
    except Exception as e:
        f.write(f"ERROR: {e}\n")
