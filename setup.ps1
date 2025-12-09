# PowerShell setup script for Windows

Write-Host "Setting up ShipLite project..." -ForegroundColor Green
Write-Host ""

# Copy .env file if it doesn't exist
if (-not (Test-Path "backend\.env")) {
    Write-Host "Creating backend\.env from .env.example..." -ForegroundColor Yellow
    Copy-Item "backend\.env.example" "backend\.env"
    Write-Host "⚠️  Please edit backend\.env and add your EASYPOST_API_KEY" -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host "✅ backend\.env already exists" -ForegroundColor Green
}

# Start Docker containers
Write-Host "Starting Docker containers..." -ForegroundColor Green
docker-compose up -d

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to start Docker containers" -ForegroundColor Red
    exit 1
}

# Wait for database to be ready
Write-Host "Waiting for database to be ready (15 seconds)..." -ForegroundColor Green
Start-Sleep -Seconds 15

# Check if containers are running
$containers = docker-compose ps --format json | ConvertFrom-Json
$running = $containers | Where-Object { $_.State -eq "running" }
if ($running.Count -lt 3) {
    Write-Host "⚠️  Some containers may not be running. Continuing anyway..." -ForegroundColor Yellow
}

# Install backend dependencies
Write-Host ""
Write-Host "Installing backend dependencies..." -ForegroundColor Green
docker-compose exec -T backend composer install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install backend dependencies" -ForegroundColor Red
    exit 1
}

# Set directory permissions
Write-Host "Setting directory permissions..." -ForegroundColor Green
docker-compose exec -T backend chmod -R 775 /var/www/html/bootstrap/cache 2>$null
docker-compose exec -T backend chmod -R 775 /var/www/html/storage 2>$null
docker-compose exec -T backend chown -R www-data:www-data /var/www/html/bootstrap/cache 2>$null
docker-compose exec -T backend chown -R www-data:www-data /var/www/html/storage 2>$null

# Generate application key
Write-Host "Generating application key..." -ForegroundColor Green
docker-compose exec -T backend php artisan key:generate --force

# Run migrations
Write-Host "Running database migrations..." -ForegroundColor Green
docker-compose exec -T backend php artisan migrate --force

if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Some migrations may have failed. Check logs if needed." -ForegroundColor Yellow
}

# Install frontend dependencies
Write-Host "Installing frontend dependencies..." -ForegroundColor Green
docker-compose exec -T frontend npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install frontend dependencies" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Access the application:" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:5173"
Write-Host "  Backend API: http://localhost:8000/api"
Write-Host ""
Write-Host "⚠️  IMPORTANT: Don't forget to set your EASYPOST_API_KEY in backend\.env" -ForegroundColor Yellow
Write-Host ""
Write-Host "To verify setup, run: .\verify-setup.ps1" -ForegroundColor Cyan

