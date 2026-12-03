FROM node:24-alpine AS packs
WORKDIR /build
COPY dist/ ./dist/
COPY build-packs.mjs theme-kit.mjs zip.mjs ./
RUN node build-packs.mjs

FROM node:24-alpine
WORKDIR /srv/vidlunex
ENV NODE_ENV=production
COPY --from=packs --chown=node:node /build/dist/ ./dist/
COPY --chown=node:node server.mjs ./server.mjs
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
