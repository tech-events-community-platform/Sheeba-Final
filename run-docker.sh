#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Text formatters
BOLD='\033[1m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

log_info() { echo -e "${CYAN}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_err() { echo -e "${RED}[ERROR]${NC} $1"; }

ACTION="${1:-up}"

if [ "$ACTION" = "help" ] || [ "$ACTION" = "--help" ] || [ "$ACTION" = "-h" ]; then
    echo -e "${BOLD}Sheeba Docker Compose Runner Usage:${NC}"
    echo "  ./run-docker.sh [action]"
    echo ""
    echo "Actions:"
    echo "  up        (Default) Build and start containers in background"
    echo "  down      Stop and remove containers"
    echo "  restart   Restart containers"
    echo "  logs      Follow container logs in real time"
    echo "  ps        List status of running containers"
    echo "  build     Build container images only"
    echo "  rebuild   Rebuild with --no-cache and start"
    echo "  clean     Stop containers, remove volumes and orphans"
    exit 0
fi

# 1. Check if Docker is installed and running
if ! command -v docker &> /dev/null; then
    log_err "Docker is not installed or not in PATH."
    exit 1
fi

if ! docker info &> /dev/null; then
    log_err "Docker daemon is not running or not accessible."
    log_warn "Please start Docker Desktop before running this script."
    exit 1
fi

# 2. Check root .env file
if [ ! -f .env ]; then
    if [ -f backend/.env ]; then
        log_info "Root .env not found. Copying configuration from backend/.env..."
        cp backend/.env .env
        log_success "Created root .env file from backend/.env."
    else
        log_warn "Neither .env nor backend/.env found. Docker will use container defaults."
    fi
fi

case "$ACTION" in
    up)
        log_info "Starting Sheeba services with Docker Compose..."
        docker compose up --build -d
        log_success "All Sheeba services are up and running!"
        echo ""
        docker compose ps
        echo ""
        echo -e "${YELLOW}Useful commands:${NC}"
        echo "  View live logs:   ./run-docker.sh logs"
        echo "  Stop containers:  ./run-docker.sh down"
        echo "  Check status:     ./run-docker.sh ps"
        ;;
    down)
        log_info "Stopping Sheeba containers..."
        docker compose down
        log_success "All containers stopped."
        ;;
    restart)
        log_info "Restarting Sheeba containers..."
        docker compose restart
        log_success "Containers restarted."
        docker compose ps
        ;;
    logs)
        log_info "Streaming container logs (Press Ctrl+C to exit)..."
        docker compose logs -f
        ;;
    ps|status)
        docker compose ps
        ;;
    build)
        log_info "Building container images..."
        docker compose build
        log_success "Build complete."
        ;;
    rebuild)
        log_info "Rebuilding container images with --no-cache and starting..."
        docker compose build --no-cache
        docker compose up -d
        log_success "Rebuilt and started containers."
        docker compose ps
        ;;
    clean)
        log_warn "Removing containers, volumes, and orphans..."
        docker compose down -v --remove-orphans
        log_success "Clean complete."
        ;;
    *)
        docker compose "$@"
        ;;
esac
