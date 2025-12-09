#!/bin/bash
# Script to view Laravel logs in real-time
echo "Viewing Laravel logs (Press Ctrl+C to stop)..."
docker-compose exec backend tail -f /var/www/html/storage/logs/laravel.log

