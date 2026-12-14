FROM node:25
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY vite.config.js ./
COPY tsconfig.json ./
COPY resources/ ./resources/
CMD ["npx", "vite", "--host", "0.0.0.0", "--port", "5172"]
