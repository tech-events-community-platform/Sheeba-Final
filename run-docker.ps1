<#
.SYNOPSIS
  Sheeba Event Platform - Docker Compose Runner Script
.DESCRIPTION
  Automates checking Docker daemon, validating environment files, and running Docker Compose commands.
.EXAMPLE
  .\run-docker.ps1              # Build and start all services in detached mode
  .\run-docker.ps1 down         # Stop all services
  .\run-docker.ps1 logs         # View and follow real-time logs
  .\run-docker.ps1 ps           # Show running container status
  .\run-docker.ps1 restart      # Restart containers
  .\run-docker.ps1 build        # Rebuild container images
#>

[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [ValidateSet('up', 'down', 'restart', 'logs', 'ps', 'status', 'build', 'rebuild', 'clean', 'help')]
    [string]$Action = 'up',

    [switch]$Follow,
    [switch]$NoBuild,
    [switch]$Foreground,
    [switch]$ExposePorts
)

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $ScriptDir

# Colors for terminal output
function Write-Info ($msg) { Write-Host "[INFO] $msg" -ForegroundColor Cyan }
function Write-Success ($msg) { Write-Host "[SUCCESS] $msg" -ForegroundColor Green }
function Write-Warn ($msg) { Write-Host "[WARN] $msg" -ForegroundColor Yellow }
function Write-Err ($msg) { Write-Host "[ERROR] $msg" -ForegroundColor Red }

# Show help without requiring Docker daemon
if ($Action.ToLower() -eq 'help') {
    Write-Host "Sheeba Docker Compose Runner Usage:" -ForegroundColor Cyan
    Write-Host "  .\run-docker.ps1 [Action] [-Options]"
    Write-Host ""
    Write-Host "Actions:"
    Write-Host "  up        (Default) Build and start containers in background"
    Write-Host "  down      Stop and remove containers"
    Write-Host "  restart   Restart containers"
    Write-Host "  logs      Follow container logs in real time"
    Write-Host "  ps        List status of running containers"
    Write-Host "  build     Build container images only"
    Write-Host "  rebuild   Rebuild with --no-cache and start"
    Write-Host "  clean     Stop containers, remove volumes and orphans"
    Write-Host ""
    Write-Host "Options:"
    Write-Host "  -ExposePorts   Automatically maps host ports (80 for frontend, 5000 for backend)"
    Write-Host "  -Foreground    Run in foreground (attached mode)"
    Write-Host "  -NoBuild       Start without rebuilding images"
    exit 0
}

# 1. Check if Docker is installed and running
try {
    $null = docker info 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Docker returned exit code $LASTEXITCODE"
    }
} catch {
    Write-Err "Docker daemon is not running or not accessible."
    Write-Warn "Please start Docker Desktop and ensure the Docker engine is running before executing this script."
    exit 1
}

# 2. Check for root .env file
$envPath = Join-Path $ScriptDir ".env"
$backendEnvPath = Join-Path $ScriptDir "backend\.env"

if (-not (Test-Path $envPath)) {
    if (Test-Path $backendEnvPath) {
        Write-Info "Root .env file not found. Copying configuration from backend\.env..."
        Copy-Item $backendEnvPath $envPath
        Write-Success "Created root .env file from backend\.env."
    } else {
        Write-Warn "Root .env not found and backend\.env was not found. Docker Compose will use default container environments."
    }
}

# 3. Handle optional host port mapping override
$overridePath = Join-Path $ScriptDir "docker-compose.override.yml"
if ($ExposePorts -and (-not (Test-Path $overridePath))) {
    Write-Info "Creating docker-compose.override.yml to bind host ports (Frontend: 80, Backend: 5000)..."
    @"
services:
  backend:
    ports:
      - "5000:5000"
  frontend:
    ports:
      - "80:80"
"@ | Out-File -FilePath $overridePath -Encoding utf8
    Write-Success "Created docker-compose.override.yml."
}

# 4. Execute action
switch ($Action.ToLower()) {
    'up' {
        Write-Info "Starting Sheeba services with Docker Compose..."
        $cmdArgs = @("compose", "up")
        if (-not $NoBuild) { $cmdArgs += "--build" }
        if (-not $Foreground) { $cmdArgs += "-d" }
        
        Write-Info "Running: docker $($cmdArgs -join ' ')"
        & docker @cmdArgs
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "All Sheeba services are up and running!"
            Write-Host ""
            Write-Host "Services status:" -ForegroundColor Yellow
            docker compose ps
            Write-Host ""
            Write-Host "Useful commands:" -ForegroundColor Gray
            Write-Host "  View live logs:   .\run-docker.ps1 logs" -ForegroundColor Gray
            Write-Host "  Stop containers:  .\run-docker.ps1 down" -ForegroundColor Gray
            Write-Host "  Check status:     .\run-docker.ps1 ps" -ForegroundColor Gray
        }
    }
    
    'down' {
        Write-Info "Stopping and removing Sheeba containers and networks..."
        docker compose down
        if ($LASTEXITCODE -eq 0) {
            Write-Success "All Sheeba containers have been stopped."
        }
    }
    
    'restart' {
        Write-Info "Restarting Sheeba containers..."
        docker compose restart
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Sheeba containers restarted."
            docker compose ps
        }
    }
    
    'logs' {
        Write-Info "Streaming container logs (Press Ctrl+C to exit)..."
        docker compose logs -f
    }
    
    'ps' {
        docker compose ps
    }
    
    'status' {
        docker compose ps
    }
    
    'build' {
        Write-Info "Building container images without starting..."
        docker compose build
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Docker images built successfully."
        }
    }
    
    'rebuild' {
        Write-Info "Rebuilding all container images (no cache) and restarting..."
        docker compose build --no-cache
        docker compose up -d
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Rebuilt and started containers."
            docker compose ps
        }
    }
    
    'clean' {
        Write-Warn "Stopping containers and removing volumes and orphan containers..."
        docker compose down -v --remove-orphans
        Write-Success "Clean complete."
    }
}
