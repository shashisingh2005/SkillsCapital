# Stage 1: Build frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci
COPY frontend ./
RUN npm run build

# Stage 2: Build backend
FROM node:20-alpine AS backend-build
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json* ./
RUN npm ci --production=false
COPY backend ./
# copy frontend static build into backend static dir
RUN mkdir -p src/static
COPY --from=frontend-build /app/frontend/dist ./src/static
RUN npm run build

# Stage 3: Production image
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=backend-build /app/backend/dist ./dist
# copy production deps (node_modules)
COPY --from=backend-build /app/backend/node_modules ./node_modules
EXPOSE 4000
CMD ["node", "dist/index.js"]
