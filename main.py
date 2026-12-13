import os
import shutil
import subprocess
import sys
import threading
import time
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / "backend"
FRONTEND_DIR = ROOT_DIR / "frontend"


def _stream_output(prefix: str, proc: subprocess.Popen) -> None:
    if not proc.stdout:
        return
    for line in proc.stdout:
        text = line.rstrip()
        if text:
            print(f"[{prefix}] {text}", flush=True)


def main() -> None:
    procs: list[subprocess.Popen] = []
    env = os.environ.copy()
    env["PYTHONUNBUFFERED"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"

    print("🚀 Запуск Verblume v2 (FastAPI + React/Vite)...", flush=True)

    backend_cmd = [
        sys.executable,
        "-m",
        "uvicorn",
        "main:app",
        "--host",
        "0.0.0.0",
        "--port",
        "8000",
        "--reload",
    ]
    backend_proc = subprocess.Popen(
        backend_cmd,
        cwd=str(BACKEND_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
        env=env,
    )
    procs.append(backend_proc)
    threading.Thread(target=_stream_output, args=("API:8000", backend_proc), daemon=True).start()

    npm_bin = shutil.which("npm.cmd") or shutil.which("npm")
    if npm_bin and FRONTEND_DIR.exists():
        frontend_proc = subprocess.Popen(
            [npm_bin, "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"],
            cwd=str(FRONTEND_DIR),
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
            env=env,
        )
        procs.append(frontend_proc)
        threading.Thread(target=_stream_output, args=("WEB:5173", frontend_proc), daemon=True).start()
        time.sleep(2.0)
        try:
            webbrowser.open("http://localhost:5173")
        except Exception:
            pass
    else:
        print("⚠️ npm не найден в PATH, запущен только backend: http://localhost:8000/docs", flush=True)

    try:
        while True:
            for p in procs:
                if p.poll() is not None:
                    print(f"⏹ Процесс завершился с кодом {p.returncode}", flush=True)
                    return
            time.sleep(0.5)
    except KeyboardInterrupt:
        pass
    finally:
        for p in procs:
            if p.poll() is None:
                try:
                    if os.name == "nt":
                        subprocess.run(["taskkill", "/F", "/T", "/PID", str(p.pid)], capture_output=True)
                    else:
                        p.terminate()
                except Exception:
                    pass
        print("🛑 Verblume v2 остановлен.", flush=True)


if __name__ == "__main__":
    main()
