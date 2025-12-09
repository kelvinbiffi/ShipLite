#!/bin/bash

echo "Setting up ShipLite project..."
echo ""

# Copy .env file if it doesn't exist
if [ ! -f backend/.env ]; then
    echo "Creating backend/.env from .env.example..."
    cp backend/.env.example backend/.env
    echo "⚠️  Please edit backend/.env and add your EASYPOST_API_KEY"
    echo ""
else
    echo "✅ backend/.env already exists"
fi

# Start Docker containers
echo "Starting Docker containers..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "❌ Failed to start Docker containers"
    exit 1
fi

# Wait for database to be ready
echo "Waiting for database to be ready (15 seconds)..."
sleep 15

# Check if containers are running
RUNNING=$(docker-compose ps --format json | jq -r '.[] | select(.State == "running") | .Name' | wc -l)
if [ "$RUNNING" -lt 3 ]; then
    echo "⚠️  Some containers may not be running. Continuing anyway..."
fi

# Install backend dependencies
echo ""
echo "Installing backend dependencies..."
docker-compose exec -T backend composer install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

# Set directory permissions
echo "Setting directory permissions..."
docker-compose exec -T backend chmod -R 775 /var/www/html/bootstrap/cache 2>/dev/null
docker-compose exec -T backend chmod -R 775 /var/www/html/storage 2>/dev/null
docker-compose exec -T backend chown -R www-data:www-data /var/www/html/bootstrap/cache 2>/dev/null
docker-compose exec -T backend chown -R www-data:www-data /var/www/html/storage 2>/dev/null

# Generate application key
echo "Generating application key..."
docker-compose exec -T backend php artisan key:generate --force

# Run migrations
echo "Running database migrations..."
docker-compose exec -T backend php artisan migrate --force

if [ $? -ne 0 ]; then
    echo "⚠️  Some migrations may have failed. Check logs if needed."
fi

# Install frontend dependencies
echo "Installing frontend dependencies..."
docker-compose exec -T frontend npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Access the application:"
echo "  Frontend: http://localhost:5173"
echo "  Backend API: http://localhost:8000/api"
echo ""
echo "⚠️  IMPORTANT: Don't forget to set your EASYPOST_API_KEY in backend/.env"
echo ""
echo "To verify setup, run: ./verify-setup.sh"

