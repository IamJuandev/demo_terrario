# ============================================
# Aquí Mismo - Dockerfile para Dokploy
# Contenedor unificado: Frontend + Backend
# ============================================

# Stage 1: Build Frontend
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
# En producción, VITE_API_URL debe estar vacío para usar rutas relativas
# ya que el backend sirve tanto la API como el frontend estático
ENV VITE_API_URL=""
RUN npm run build

# Stage 2: Setup Backend + Serve Frontend
FROM node:22-alpine
WORKDIR /app

# Instalar dependencias del backend (solo producción)
COPY backend/package*.json ./
RUN npm ci --omit=dev

# Copiar código del backend
COPY backend/ ./

# Copiar build del frontend al directorio public del backend
COPY --from=frontend-build /app/frontend/dist ./public

# Crear directorios persistentes para datos y uploads
RUN mkdir -p /app/data /app/uploads

# Variables de entorno por defecto
ENV NODE_ENV=production
ENV PORT=3001

# Exponer puerto (Dokploy lee esta directiva)
EXPOSE 3001

# Healthcheck para Dokploy
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/api/businesses || exit 1

CMD ["node", "index.js"]
