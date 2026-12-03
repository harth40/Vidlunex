FROM node:24-alpine AS packs
RUN apk add --no-cache zip
WORKDIR /build
COPY dist/catalog.js ./dist/catalog.js
COPY dist/media/ ./dist/media/
COPY build-packs.mjs ./
RUN node build-packs.mjs

FROM node:24-alpine
WORKDIR /srv/vidlunex
ENV NODE_ENV=production
COPY --chown=node:node dist/ ./dist/
COPY --from=packs --chown=node:node /build/dist/packs/ ./dist/packs/
COPY --chown=node:node server.mjs ./server.mjs
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
