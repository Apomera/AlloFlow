@echo off
setlocal
cd /d "%~dp0Portland-Learning-Lab-Plans" || exit /b 1
if not exist "packets-site-manifest.json" exit /b 1
python -c "import http.server,webbrowser; server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler); webbrowser.open('http://127.0.0.1:'+str(server.server_port)+'/'); server.serve_forever()"
if errorlevel 1 pause
