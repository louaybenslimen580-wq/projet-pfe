$ErrorActionPreference = 'Stop'

$frontendRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$test2Root = Split-Path -Parent $frontendRoot
Push-Location $frontendRoot

Write-Host "Stopping existing dotnet/node processes..."

Get-Process dotnet -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

$frontendPath = $frontendRoot
$backendProject = Join-Path $test2Root "Application\Application\Application.csproj"

if (!(Test-Path $frontendPath)) {
    Write-Error "Frontend folder not found: $frontendPath"
    exit 1
}

if (!(Test-Path $backendProject)) {
    Write-Error "Backend project not found: $backendProject"
    exit 1
}

Write-Host "Installing frontend dependencies..."
Push-Location $frontendPath
npm install
Pop-Location

Write-Host "Building backend..."
dotnet build $backendProject --configuration Debug

Write-Host "Starting backend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "dotnet run --project `"$backendProject`" --configuration Debug"

Start-Sleep -Seconds 5

Write-Host "Starting frontend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd `"$frontendPath`"; npm start"

Write-Host "Backend and frontend launched."
Pop-Location