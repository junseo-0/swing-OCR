import subprocess
import os

def run_and_log(cmd, logfile):
    with open(logfile, 'w') as f:
        try:
            result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
            f.write(f"CMD: {cmd}\n")
            f.write(f"STDOUT:\n{result.stdout}\n")
            f.write(f"STDERR:\n{result.stderr}\n")
        except Exception as e:
            f.write(f"ERROR: {e}\n")

run_and_log("dir", "debug_dir.txt")
run_and_log("cd frontend && npm run build", "debug_frontend.txt")
run_and_log("cd backend && venv\\Scripts\\pip list", "debug_backend.txt")
