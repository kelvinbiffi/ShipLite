#!/bin/bash

# Create necessary directories
mkdir -p /var/www/html/bootstrap/cache
mkdir -p /var/www/html/storage/framework/cache
mkdir -p /var/www/html/storage/framework/sessions
mkdir -p /var/www/html/storage/framework/views
mkdir -p /var/www/html/storage/logs

# Set permissions
chown -R www-data:www-data /var/www/html/bootstrap/cache
chown -R www-data:www-data /var/www/html/storage
chmod -R 775 /var/www/html/bootstrap/cache
chmod -R 775 /var/www/html/storage

# Generate app key if not set
if ! grep -q "APP_KEY=base64:" /var/www/html/.env; then
    cd /var/www/html && php artisan key:generate --force
fi

echo "Initialization complete!"

