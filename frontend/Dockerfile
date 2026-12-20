# --- build ---
FROM node:22-alpine AS build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend .
# Shared with Spring Boot; request.ts imports these files directly.
COPY libs ../libs

# Next resolves this rewrite while building. Browser code stays same-origin
# (`/api`), so host browsers and Selenium containers need no URL-specific JS.
ARG API_INTERNAL_URL=http://backend:8080
ENV API_INTERNAL_URL=$API_INTERNAL_URL
RUN npm run build

# --- chay ---
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/frontend/.next/standalone ./
COPY --from=build /app/frontend/.next/static ./frontend/.next/static
COPY --from=build /app/frontend/public ./frontend/public
EXPOSE 3000
CMD ["node", "frontend/server.js"]
