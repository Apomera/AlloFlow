FROM node:22-alpine

WORKDIR /app
COPY store.cjs server.cjs oneroster.cjs ./

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8787
ENV DISTRICT_DB_PATH=/data/district_hub.sqlite
ENV PSEUDONYMOUS_ONLY=1

VOLUME ["/data"]
EXPOSE 8787

CMD ["node", "server.cjs"]
