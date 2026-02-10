# Flats Dashboard - Docker Commands

# Default recipe: show available commands
default:
    @just --list

# Build and start all containers
up:
    docker-compose up --build

# Start in detached mode (background)
upd:
    docker-compose up --build -d

# Stop the containers
stop:
    docker-compose stop

# Stop and remove containers
down:
    docker-compose down

# View logs for all services
logs:
    docker-compose logs -f

# View logs for backend only
logs-backend:
    docker-compose logs -f backend

# View logs for frontend only
logs-frontend:
    docker-compose logs -f frontend

# View logs for mongodb only
logs-db:
    docker-compose logs -f mongodb

# Restart all containers
restart:
    docker-compose restart

# Rebuild without cache
rebuild:
    docker-compose build --no-cache
    docker-compose up -d

# Shell into the frontend container
shell:
    docker-compose exec frontend sh

# Shell into the backend container
shell-backend:
    docker-compose exec backend sh

# Check container status
status:
    docker-compose ps

# Clean up: remove containers, volumes, and images
clean:
    docker-compose down -v --rmi local

# Install new npm package in frontend (usage: just install <package>)
install package:
    docker-compose exec frontend npm install {{package}}

# Install new npm package in backend (usage: just install-backend <package>)
install-backend package:
    docker-compose exec backend npm install {{package}}

# Run npm command inside frontend container (usage: just npm <command>)
npm *args:
    docker-compose exec frontend npm {{args}}

# Run npm command inside backend container (usage: just npm-backend <command>)
npm-backend *args:
    docker-compose exec backend npm {{args}}
