# PowerShell script to verify project setup

Write-Host "Verifying ShipLite setup..." -ForegroundColor Green
Write-Host ""

$errors = @()

# Check if .env exists
if (-not (Test-Path "backend\.env")) {
    Write-Host "❌ backend\.env not found" -ForegroundColor Red
    $errors += "Missing backend\.env file"
} else {
    Write-Host "✅ backend\.env exists" -ForegroundColor Green
    
    # Check if EASYPOST_API_KEY is set
    $envContent = Get-Content "backend\.env" -Raw
    if ($envContent -notmatch "EASYPOST_API_KEY=.*[^your_test_api_key_here]") {
        Write-Host "⚠️  EASYPOST_API_KEY may not be configured" -ForegroundColor Yellow
    } else {
        Write-Host "✅ EASYPOST_API_KEY appears to be configured" -ForegroundColor Green
    }
}

# Check if containers are running
Write-Host ""
Write-Host "Checking Docker containers..." -ForegroundColor Cyan
$containers = docker-compose ps --format json | ConvertFrom-Json
$running = $containers | Where-Object { $_.State -eq "running" }

if ($running.Count -eq 0) {
    Write-Host "❌ No containers are running" -ForegroundColor Red
    $errors += "Docker containers not running"
} else {
    Write-Host "✅ $($running.Count) container(s) running" -ForegroundColor Green
    foreach ($container in $running) {
        Write-Host "   - $($container.Name): $($container.State)" -ForegroundColor Gray
    }
}

# Check database connection
Write-Host ""
Write-Host "Checking database..." -ForegroundColor Cyan
try {
    $result = docker-compose exec -T backend php artisan migrate:status 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database connection successful" -ForegroundColor Green
    } else {
        Write-Host "❌ Database connection failed" -ForegroundColor Red
        $errors += "Cannot connect to database"
    }
} catch {
    Write-Host "❌ Cannot check database (containers may not be running)" -ForegroundColor Red
    $errors += "Database check failed"
}

# Check migrations
Write-Host ""
Write-Host "Checking migrations..." -ForegroundColor Cyan
try {
    $migrations = docker-compose exec -T backend php artisan migrate:status 2>&1 | Select-String -Pattern "Ran|Pending"
    if ($migrations) {
        Write-Host "✅ Migrations found" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Cannot check migrations" -ForegroundColor Yellow
}

Write-Host ""
if ($errors.Count -eq 0) {
    Write-Host "✅ Setup looks good!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Access the application:" -ForegroundColor Cyan
    Write-Host "  Frontend: http://localhost:5173"
    Write-Host "  Backend API: http://localhost:8000/api"
} else {
    Write-Host "❌ Found $($errors.Count) issue(s):" -ForegroundColor Red
    foreach ($error in $errors) {
        Write-Host "  - $error" -ForegroundColor Red
    }
    Write-Host ""
    Write-Host "Run the setup script to fix issues:" -ForegroundColor Yellow
    Write-Host "  .\setup.ps1"
}

