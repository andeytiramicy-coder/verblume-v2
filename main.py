import os
import subprocess
import sys
import time
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BACKEND_DIR = ROOT / "backend"
FRONTEND_DIR = ROOT / "frontend"


def get_backend_python() -> str:
    win_py = BACKEND_DIR / "venv" / "Scripts" / "python.exe"
    if win_py.exists():
        return str(win_py)
    nix_py = BACKEND_DIR / "venv" / "bin" / "python"
    if nix_py.exists():
        return str(nix_py)
    return sys.executable


def main() -> None:
    procs: list[subprocess.Popen] = []
    py_exe = get_backend_python()
    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"

    try:
        print("🚀 Запуск Backend (FastAPI на http://localhost:8000)...", flush=True)
        backend_proc = subprocess.Popen(
            [py_exe, "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"],
            cwd=str(BACKEND_DIR),
        )
        procs.append(backend_proc)

        print("🎨 Запуск Frontend (Vite на http://localhost:5173)...", flush=True)
        frontend_proc = subprocess.Popen(
            [npm_cmd, "run", "dev"],
            cwd=str(FRONTEND_DIR),
        )
        procs.append(frontend_proc)

        time.sleep(2.5)
        print("🌐 Открываю http://localhost:5173 в браузере...", flush=True)
        webbrowser.open("http://localhost:5173")

        while True:
            if backend_proc.poll() is not None or frontend_proc.poll() is not None:
                break
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n⏹ Остановка серверов Verblume v2...", flush=True)
    finally:
        for p in procs:
            if p.poll() is None:
                try:
                    if os.name == "nt":
                        subprocess.run(
                            ["taskkill", "/F", "/T", "/PID", str(p.pid)],
                            capture_output=True,
                        )
                    else:
                        p.terminate()
                except Exception:
                    pass
        print("✅ Все процессы Verblume v2 завершены.", flush=True)


if __name__ == "__main__":
    main()
