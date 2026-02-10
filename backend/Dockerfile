FROM node:20-alpine

WORKDIR /usr/src/app

# Copy package files first
COPY package*.json ./

# Install dependencies and ensure node_modules permissions
RUN npm install && \
    npm cache clean --force && \
    mkdir -p node_modules && \
    chown -R node:node .

# Copy and setup entrypoint script (sed removes Windows CRLF line endings)
COPY docker-entrypoint.sh /usr/local/bin/
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint.sh && \
    chmod +x /usr/local/bin/docker-entrypoint.sh

# Switch to non-root user
USER node

# Expose port
EXPOSE 3000

# Use entrypoint to check deps before starting
ENTRYPOINT ["docker-entrypoint.sh"]

# Start server directly with node
CMD ["node", "app/server.js"]
