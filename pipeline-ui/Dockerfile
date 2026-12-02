#
# Build stage
#
FROM node:22-alpine AS build
WORKDIR /app
RUN apk add --no-cache openjdk17-jre-headless
COPY pipeline-ui/package*.json ./
RUN npm ci
COPY pipeline-ui/src ./src
COPY pipeline-ui/public ./public
COPY pipeline-ui/index.html .
COPY pipeline-ui/vite.config.ts .
COPY pipeline-ui/tsconfig*.json ./
COPY pipeline-ui/tailwind.config.js pipeline-ui/postcss.config.js ./
COPY pipeline-ui/openapitools.json .
COPY apis/openapi-spec /apis/openapi-spec
RUN npm run generate:client-code && npm run generate:add-ts-nocheck
# Copy all env files so they are available as an optional override.
# Pass --build-arg ENV_FILE=.env.local-e2e to use a specific env file;
# omit it to fall back to the defaults below.
COPY pipeline-ui/.env* ./
ARG ENV_FILE
ARG VITE_API_BASE_URL=http://localhost:8080/api/v1
ARG VITE_IDP=keycloak
ARG VITE_KC_URL=http://localhost:8180
ARG VITE_KC_REALM=SpringBootRealm
ARG VITE_KC_CLIENTID=pipeline-app
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_IDP=${VITE_IDP}
ENV VITE_KC_URL=${VITE_KC_URL}
ENV VITE_KC_REALM=${VITE_KC_REALM}
ENV VITE_KC_CLIENTID=${VITE_KC_CLIENTID}
RUN if [ -n "$ENV_FILE" ] && [ -f "$ENV_FILE" ]; then \
      grep -v '^#' "$ENV_FILE" | grep -v '^VITE_ENV' > /tmp/.env.filtered; \
      set -a && . /tmp/.env.filtered && set +a && rm /tmp/.env.filtered; \
    fi && npm run build

#
# Serve stage
#
FROM node:22-alpine
RUN npm install -g serve
WORKDIR /app
COPY --from=build /app/dist ./dist
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
