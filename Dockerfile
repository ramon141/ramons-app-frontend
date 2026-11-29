# Imagem de produção do frontend (multi-stage): build do Vite -> nginx.
# Build: docker build --build-arg VITE_API_URL=https://api.seudominio.com -t ramons-app-frontend .
ARG NODE_IMAGE=node:24-alpine
ARG NGINX_IMAGE=nginx:1.29-alpine

# ---- Build (tsc + vite build) ----
FROM ${NODE_IMAGE} AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# A URL da API é embutida no bundle em tempo de build (Vite lê VITE_*).
ARG VITE_API_URL
RUN echo "$VITE_API_URL" | grep -Eq '^https://[^/]+$' || (echo "ERRO: VITE_API_URL deve ser https://dominio, sem barra no fim (ex https://api.seudominio.com)" >&2; exit 1)
ENV VITE_API_URL=${VITE_API_URL}

COPY . .
RUN npm run build

# ---- Runtime: arquivos estáticos no nginx ----
FROM ${NGINX_IMAGE} AS runtime
# CSP com origens exatas: connect-src na API; img-src padrão https: (informe a
# origem do MinIO/CDN em CSP_IMG_SRC para restringir).
ARG VITE_API_URL
ARG CSP_IMG_SRC=https:
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/security-headers.conf /etc/nginx/snippets/security-headers.conf
RUN sed -i "s#__API_ORIGIN__#${VITE_API_URL}#; s#__IMG_SRC__#${CSP_IMG_SRC}#" /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1/healthz || exit 1
