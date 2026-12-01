@echo off
setlocal
set "NUR_CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%NUR_CHROME%" set "NUR_CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%NUR_CHROME%" set "NUR_CHROME=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not exist "%NUR_CHROME%" (
  echo Google Chrome was not found. Install Chrome to use this launcher.
  pause
  exit /b 1
)
start "" "%NUR_CHROME%" --user-data-dir="%LOCALAPPDATA%\NUR_Translate\ChromeProfile" --no-first-run --autoplay-policy=no-user-gesture-required --new-window "%~dp0index.html"
