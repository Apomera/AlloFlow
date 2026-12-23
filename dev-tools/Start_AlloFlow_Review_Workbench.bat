@echo off
setlocal
title AlloFlow Zero-Terminal Remediation Review Workbench (Localhost Only)

set "SCRIPT_DIR=%~dp0"
for %%I in ("%SCRIPT_DIR%..") do set "REPO_ROOT=%%~fI"

REM Default root: PPS v9 showcase if present, otherwise a local review_workbench folder beside the repo
if "%~1"=="" (
  if exist "%USERPROFILE%\OneDrive\Desktop\AlloFlow-PPS-Evidence-Package-UPDATED-v9" (
    set "WORK_ROOT=%USERPROFILE%\OneDrive\Desktop\AlloFlow-PPS-Evidence-Package-UPDATED-v9"
  ) else (
    set "WORK_ROOT=%REPO_ROOT%\review_workbench_local"
  )
) else (
  set "WORK_ROOT=%~1"
)

if "%ALLOFLOW_PORT%"=="" set "ALLOFLOW_PORT=4173"

echo ============================================================================
echo  AlloFlow Zero-Terminal Review Workbench (Localhost Only - 127.0.0.1)
echo  Root: %WORK_ROOT%
echo  URL : http://127.0.0.1:%ALLOFLOW_PORT%/
echo  Advisory human-review workbench only (never certifies legal compliance).
echo  Close this window or press Ctrl+C to stop the local server.
echo ============================================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found on PATH. Install Node.js 20+ and try again.
  pause
  exit /b 1
)

REM Open browser after a short delay once the local server binds
start "" cmd /c "ping -n 3 127.0.0.1 >nul && start http://127.0.0.1:%ALLOFLOW_PORT%/"

node "%REPO_ROOT%\dev-tools\day2_review_server.cjs" --root "%WORK_ROOT%" --port %ALLOFLOW_PORT% --host 127.0.0.1
if errorlevel 1 (
  echo.
  echo [Server exited with an error. Press any key to close.]
  pause
)
endlocal
