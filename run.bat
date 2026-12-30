@echo off
set "PYTHONPATH=%~dp0;%~dp0.venv\Lib\site-packages"
echo ========================================================
echo Starting AI Data Analyst Platform on http://127.0.0.1:8000
echo ========================================================
set "UV_PY=%APPDATA%\uv\python\cpython-3.11-windows-x86_64-none\python.exe"
if exist "%UV_PY%" (
    "%UV_PY%" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
) else if exist "%~dp0.venv\Scripts\python.exe" (
    "%~dp0.venv\Scripts\python.exe" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
) else (
    python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
)
