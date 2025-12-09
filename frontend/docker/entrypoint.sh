#!/bin/sh
set -e

echo "🚀 Starting ShipLite Frontend Setup..."

# Check if vite is installed (the volume mount might have cleared node_modules)
# We check for vite specifically since it's required to run the dev server
VITE_PATH="/app/node_modules/vite/package.json"
VITE_BIN="/app/node_modules/.bin/vite"

if [ ! -d "/app/node_modules" ] || [ ! -f "$VITE_PATH" ] || [ ! -f "$VITE_BIN" ]; then
    echo "📦 node_modules missing or incomplete, installing dependencies..."
    echo "   This may take a few minutes on first run..."
    cd /app
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ npm install failed!"
        exit 1
    fi
    echo "✅ Dependencies installed successfully!"
    
    # Verify vite was installed
    if [ ! -f "$VITE_BIN" ]; then
        echo "❌ Error: vite still not found after installation!"
        echo "   Checking node_modules contents..."
        ls -la /app/node_modules | head -20
        exit 1
    fi
else
    echo "✅ Dependencies already installed (vite found)"
fi

echo "✅ Frontend setup complete!"
echo ""

# Start Vite dev server
exec npm run dev -- --host 0.0.0.0
