FROM gcr.io/distroless/nodejs24-debian13

ENV NODE_ENV=production

WORKDIR /app

COPY apps/playroom/server/app.mts apps/playroom/server/index.mts ./server/
COPY apps/playroom/dist ./dist

EXPOSE 8080
CMD ["server/index.mts"]
