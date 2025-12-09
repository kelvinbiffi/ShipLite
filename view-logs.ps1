# PowerShell script to view Laravel logs in real-time
Write-Host "Viewing Laravel logs (Press Ctrl+C to stop)..." -ForegroundColor Green
docker-compose exec backend tail -f /var/www/html/storage/logs/laravel.log

