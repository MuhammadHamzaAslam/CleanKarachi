FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY src ./src
USER node
# Not through npm, so the process itself receives SIGTERM and can finish its requests.
CMD ["node", "src/server.js"]
