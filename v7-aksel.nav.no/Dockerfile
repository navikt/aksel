FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:24-slim

WORKDIR /app
COPY v7-aksel.nav.no/website/.next/standalone ./
COPY v7-aksel.nav.no/website/next-logger.config.js ./

ENV NODE_ENV=production

EXPOSE 3000
CMD ["v7-aksel.nav.no/website/server.js"]