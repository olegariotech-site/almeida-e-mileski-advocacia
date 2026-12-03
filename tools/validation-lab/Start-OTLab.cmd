@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (echo Instale Node.js 22 LTS x64 pelo site oficial. & exit /b 1)
node -e "if(Number(process.versions.node.split('.')[0])<22)process.exit(1)"
if errorlevel 1 (echo Node.js 22 ou superior necessario. & exit /b 1)
if not exist "node_modules\playwright\package.json" (
 call npm.cmd install --ignore-scripts --no-audit --no-fund
 if errorlevel 1 exit /b 1
)
node run.cjs %*
exit /b %errorlevel%
