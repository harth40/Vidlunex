FROM node:24-alpine
WORKDIR /srv/vidlunex
ENV NODE_ENV=production
COPY --chown=node:node dist/ ./dist/
COPY --chown=node:node server.mjs ./server.mjs
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
