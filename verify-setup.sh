#!/bin/bash
# Script to verify project setup

echo "Verifying ShipLite setup..."
echo ""

ERRORS=0

# Check if .env exists
if [ ! -f "backend/.env" ]; then
    echo "❌ backend/.env not found"
    ERRORS=$((ERRORS + 1))
else
    echo "✅ backend/.env exists"
    
    # Check if EASYPOST_API_KEY is set
    if grep -q "EASYPOST_API_KEY=your_test_api_key_here" backend/.env; then
        echo "⚠️  EASYPOST_API_KEY may not be configured"
    else
        echo "✅ EASYPOST_API_KEY appears to be configured"
    fi
fi

# Check if containers are running
echo ""
echo "Checking Docker containers..."
RUNNING=$(docker-compose ps --format json | jq -r '.[] | select(.State == "running") | .Name' | wc -l)

if [ "$RUNNING" -eq 0 ]; then
    echo "❌ No containers are running"
    ERRORS=$((ERRORS + 1))
else
    echo "✅ $RUNNING container(s) running"
    docker-compose ps --format "table {{.Name}}\t{{.State}}" | grep -v "NAME"
fi

# Check database connection
echo ""
echo "Checking database..."
if docker-compose exec -T backend php artisan migrate:status > /dev/null 2>&1; then
    echo "✅ Database connection successful"
else
    echo "❌ Database connection failed"
    ERRORS=$((ERRORS + 1))
fi

# Check migrations
echo ""
echo "Checking migrations..."
MIGRATIONS=$(docker-compose exec -T backend php artisan migrate:status 2>&1 | grep -c "Ran\|Pending" || echo "0")
if [ "$MIGRATIONS" -gt 0 ]; then
    echo "✅ Migrations found"
fi

echo ""
if [ $ERRORS -eq 0 ]; then
    echo "✅ Setup looks good!"
    echo ""
    echo "Access the application:"
    echo "  Frontend: http://localhost:5173"
    echo "  Backend API: http://localhost:8000/api"
else
    echo "❌ Found $ERRORS issue(s)"
    echo ""
    echo "Run the setup script to fix issues:"
    echo "  ./setup.sh"
fi

