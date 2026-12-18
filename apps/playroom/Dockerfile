FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:24-slim

WORKDIR /app

COPY apps/playroom/server/app.mts apps/playroom/server/index.mts ./server/
COPY apps/playroom/dist ./dist

EXPOSE 8080
CMD ["server/index.mts"]
