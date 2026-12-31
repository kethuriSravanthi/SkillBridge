# Starts all SkillBridge services, runs the full end-to-end smoke test,
# and opens the app in your browser. Safe to run more than once.
$root = Split-Path -Parent $PSScriptRoot

function Test-Port([int]$port) {
  return [bool](Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
}

# 1. MongoDB
if (-not (Test-Port 27017)) {
  Write-Host 'Starting MongoDB service...' -ForegroundColor Yellow
  try {
    Start-Service MongoDB -ErrorAction Stop
  } catch {
    Write-Host 'Could not start MongoDB automatically. Please start mongod first.' -ForegroundColor Red
    exit 1
  }
} else {
  Write-Host 'MongoDB is running (port 27017)' -ForegroundColor Green
}

# 2. Backend
if (-not (Test-Port 5000)) {
  Write-Host 'Starting backend on http://localhost:5000 ...' -ForegroundColor Yellow
  Start-Process -FilePath 'powershell.exe' -ArgumentList @(
    '-NoExit', '-Command', "Set-Location -LiteralPath '$root\server'; npm run dev"
  )
} else {
  Write-Host 'Backend already running (port 5000)' -ForegroundColor Green
}

# 3. Frontend
if (-not (Test-Port 5175)) {
  Write-Host 'Starting frontend on http://localhost:5175 ...' -ForegroundColor Yellow
  Start-Process -FilePath 'powershell.exe' -ArgumentList @(
    '-NoExit', '-Command', "Set-Location -LiteralPath '$root\client'; npm run dev"
  )
} else {
  Write-Host 'Frontend already running (port 5175)' -ForegroundColor Green
}

# 4. Wait until both servers respond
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

# 5. Run the full end-to-end API smoke test
Write-Host 'Running the end-to-end smoke test...' -ForegroundColor Cyan
Push-Location "$root\server"
npm run test:smoke
$smokeExit = $LASTEXITCODE
Pop-Location

# 6. Open the app in the default browser
Start-Process 'http://localhost:5175'
Write-Host 'SkillBridge is ready at http://localhost:5175' -ForegroundColor Green
exit $smokeExit
