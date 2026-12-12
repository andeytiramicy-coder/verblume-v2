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


def ensure_aiosqlite(py_exe: str) -> None:
    check = subprocess.run([py_exe, "-c", "import aiosqlite"], capture_output=True)
    if check.returncode != 0:
        print("📦 Устанавливаю aiosqlite для локальной БД...", flush=True)
        subprocess.run([py_exe, "-m", "pip", "install", "aiosqlite", "--quiet"], check=False)


def main() -> None:
    procs: list[tuple[str, subprocess.Popen]] = []
    py_exe = get_backend_python()
    ensure_aiosqlite(py_exe)

    env = os.environ.copy()
    node_dir = r"C:\Program Files\nodejs"
    if os.path.isdir(node_dir) and node_dir.lower() not in env.get("PATH", "").lower():
        env["PATH"] = f"{node_dir};{env.get('PATH', '')}"

    npm_cmd = str(Path(node_dir) / "npm.cmd") if (Path(node_dir) / "npm.cmd").exists() else ("npm.cmd" if os.name == "nt" else "npm")

    try:
        print("🚀 Запуск Backend (FastAPI на http://localhost:8000)...", flush=True)
        backend_proc = subprocess.Popen(
            [py_exe, "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"],
            cwd=str(BACKEND_DIR),
            env=env,
        )
        procs.append(("Backend", backend_proc))

        print("🎨 Запуск Frontend (Vite на http://localhost:5173)...", flush=True)
        frontend_proc = subprocess.Popen(
            [npm_cmd, "run", "dev"],
            cwd=str(FRONTEND_DIR),
            env=env,
        )
        procs.append(("Frontend", frontend_proc))

        time.sleep(2.5)
        print("🌐 Открываю http://localhost:5173 в браузере...", flush=True)
        webbrowser.open("http://localhost:5173")

        while True:
            for name, p in procs:
                rc = p.poll()
                if rc is not None:
                    print(f"⚠️ Процесс {name} завершился с кодом {rc}!", flush=True)
                    return
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n⏹ Остановка серверов Verblume v2...", flush=True)
    finally:
        for _, p in procs:
            if p.poll() is None:
                try:
                    if os.name == "nt":
                        subprocess.run(["taskkill", "/F", "/T", "/PID", str(p.pid)], capture_output=True)
                    else:
                        p.terminate()
                except Exception:
                    pass
        print("✅ Все процессы Verblume v2 завершены.", flush=True)


if __name__ == "__main__":
    main()
