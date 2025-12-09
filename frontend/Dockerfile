FROM node:20-alpine

WORKDIR /app

# Copy package files first (for better caching)
COPY package.json package-lock.json* ./

# Install dependencies during build (as fallback)
# The volume mount will override this, but entrypoint will reinstall if needed
RUN npm install --prefer-offline --no-audit || true

# Copy entrypoint script
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Copy app files
COPY . .

# Expose Vite dev server port
EXPOSE 5173

# Use entrypoint script
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]

