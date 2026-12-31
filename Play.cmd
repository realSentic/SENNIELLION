@echo off
cd /d "%~dp0"
if exist ".env.local" (
 node --env-file=.env.local server.js --open
) else (
powershell.exe -NoProfile -Command "if (!$env:GEMINI_API_KEY) { $s=Read-Host 'Gemini API key' -AsSecureString; $env:GEMINI_API_KEY=[Net.NetworkCredential]::new('', $s).Password }; node server.js --open"
)
pause
