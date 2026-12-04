param([switch]$Real,[switch]$Chromium,[switch]$AllowUnsupportedWindows10)
$ErrorActionPreference = 'Stop'
$build = [int](Get-CimInstance Win32_OperatingSystem).BuildNumber
if ($build -lt 22000 -and -not $AllowUnsupportedWindows10) { throw 'Windows 10: compatibilidade não homologada. Para tentativa local experimental, use -AllowUnsupportedWindows10. Preferir Windows 11.' }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Instale Node.js 22 LTS x64 pelo site oficial e reabra o PowerShell.' }
if ([int]((& node -p 'process.versions.node.split(".")[0]')) -lt 22) { throw 'Node.js 22 ou superior necessário.' }
Push-Location $PSScriptRoot
try {
 if (-not (Test-Path 'node_modules/playwright/package.json')) {
  & npm.cmd install --ignore-scripts --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { throw 'Instalação falhou; sem retentativa.' }
 }
 if ($Chromium) { & npx.cmd --no-install playwright install chromium; if ($LASTEXITCODE -ne 0) { throw 'Instalação do Chromium falhou.' } }
 $otArgs = @('run.cjs')
 if ($Real) { $otArgs += '--real' }
 if ($Chromium) { $otArgs += '--chromium' }
 & node @otArgs
 if ($LASTEXITCODE -ne 0) { throw 'Executor interrompido; consulte o relatório sanitizado.' }
} finally { Pop-Location }
