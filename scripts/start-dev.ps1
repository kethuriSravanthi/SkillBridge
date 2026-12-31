# Executes the complete SkillBridge project in one command:
# installs dependencies, builds the frontend, starts any missing service,
# runs the full end-to-end smoke test, and opens the app in your browser.
# Safe to run more than once.
$root = Split-Path -Parent $PSScriptRoot

function Test-Port([int]$port) {
  return [bool](Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
}

function Run-Step([string]$label, [string]$dir, [string[]]$npmArgs) {
  Write-Host "`n==> $label" -ForegroundColor Cyan
  Push-Location $dir
  try {
    & npm @npmArgs
    if ($LASTEXITCODE -ne 0) {
      Write-Host "$label failed (exit code $LASTEXITCODE)" -ForegroundColor Red
      exit $LASTEXITCODE
    }
  } finally {
    Pop-Location
  }
}

# 1. Install all packages (fast no-op when already up to date)
Run-Step 'Installing server packages' "$root\server" @('install')
Run-Step 'Installing client packages' "$root\client" @('install')

# 2. Verify the production frontend build
Run-Step 'Building frontend' "$root\client" @('run', 'build')

# 3. MongoDB
if (-not (Test-Port 27017)) {
  Write-Host "`n==> Starting MongoDB service..." -ForegroundColor Yellow
  try {
    Start-Service MongoDB -ErrorAction Stop
  } catch {
    Write-Host 'Could not start MongoDB automatically. Please start mongod first.' -ForegroundColor Red
    exit 1
  }
} else {
  Write-Host "`n==> MongoDB is running (port 27017)" -ForegroundColor Green
}

# 4. Backend
if (-not (Test-Port 5000)) {
  Write-Host '==> Starting backend on http://localhost:5000 ...' -ForegroundColor Yellow
  Start-Process -FilePath 'powershell.exe' -ArgumentList @(
    '-NoExit', '-Command', "Set-Location -LiteralPath '$root\server'; npm run dev"
  )
} else {
  Write-Host '==> Backend already running (port 5000)' -ForegroundColor Green
}

# 5. Frontend
if (-not (Test-Port 5175)) {
  Write-Host '==> Starting frontend on http://localhost:5175 ...' -ForegroundColor Yellow
  Start-Process -FilePath 'powershell.exe' -ArgumentList @(
    '-NoExit', '-Command', "Set-Location -LiteralPath '$root\client'; npm run dev"
  )
} else {
  Write-Host '==> Frontend already running (port 5175)' -ForegroundColor Green
}

# 6. Wait until both servers respond
$ready = $false
for ($i = 0; $i -lt 30; $i++) {
  try {
    $health = Invoke-RestMethod -Uri 'http://localhost:5000/api/health' -TimeoutSec 1
    $front = Invoke-WebRequest -Uri 'http://localhost:5175/' -UseBasicParsing -TimeoutSec 1
    if ($health.success -and $front.StatusCode -eq 200) {
      $ready = $true
      break
    }
  } catch {
    Start-Sleep -Seconds 1
  }
}
if (-not $ready) {
  Write-Host 'Servers did not become ready in time. Check the terminal windows for errors.' -ForegroundColor Red
  exit 1
}

# 7. Automated unit + integration tests, then full phase-by-phase API smoke test
Run-Step 'Running the automated test suite' "$root\server" @('test')
Run-Step 'Running the end-to-end smoke test' "$root\server" @('run', 'test:smoke')

# 8. Open the app in the default browser
Start-Process 'http://localhost:5175'
Write-Host "`nALL DONE - SkillBridge is ready at http://localhost:5175" -ForegroundColor Green
