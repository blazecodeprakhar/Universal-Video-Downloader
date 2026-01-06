# Use a lightweight Node.js image with basic Linux tools
FROM node:18-slim

# Install system dependencies required for yt-dlp and ffmpeg
# python3: required by yt-dlp
# ffmpeg: required for merging video+audio
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy package files first (for efficient caching)
COPY package*.json ./

# Install Node.js dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose the port the app runs on
EXPOSE 5000

# Start command
CMD ["npm", "start"]
