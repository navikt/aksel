import path from "node:path";
import { createSandboxServer, log } from "./app.mts";

const port = Number(process.env.PORT ?? 8080);

const server = createSandboxServer({
  root: path.resolve(import.meta.dirname, "../dist"),
  production: process.env.NODE_ENV === "production",
});

server.listen(port, () => {
  log("info", "Aksel sandbox listening", { port });
});

/* Nais stops routing traffic before SIGTERM, so we only need to finish in-flight requests. */
function shutdown() {
  server.close(() => {
    log("info", "Aksel sandbox shutting down");
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
