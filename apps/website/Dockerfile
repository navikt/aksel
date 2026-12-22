FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:24-slim

WORKDIR /app
COPY apps/website/.next/standalone ./
COPY apps/website/next-logger.config.js ./

ENV NODE_ENV=production
ENV NODE_OPTIONS='-r next-logger'

EXPOSE 3000
CMD ["apps/website/server.js"]