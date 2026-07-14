FROM node:18-alpine

WORKDIR /app

# Install system dependencies
RUN apk add --no-cache libc6-compat

# Copy package descriptors first to leverage caching
COPY package*.json ./

# Install npm packages
RUN npm install

# Copy application source files
COPY . .

# Expose port for Next.js and WebSockets
EXPOSE 3000

# Set default startup command to dev:combined (Next.js dev + WebSockets)
CMD ["npm", "run", "dev:combined"]
