#!/bin/sh
set -e

# Check if node_modules exists and has the right packages
# If package.json changed since last build, reinstall dependencies
if [ ! -d "node_modules" ] || [ ! -f "node_modules/.package-lock.json" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Execute the main command
exec "$@"
