@echo off
title MeraTube Server
echo Starting MeraTube on http://localhost:8000 ...
start "" "http://localhost:8000"
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8000 --bind 127.0.0.1
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    py -m http.server 8000 --bind 127.0.0.1
  ) else (
    echo Python not found! Please install Python 3 or open index.html with VS Code Live Server.
    pause
  )
)
