import path from "node:path";
import { createSandboxServer } from "./app.mts";

const port = Number(process.env.PORT ?? 8080);

const server = createSandboxServer({
  root: path.resolve(import.meta.dirname, "../dist"),
  origin: process.env.SANDBOX_ORIGIN ?? `http://localhost:${port}`,
});

server.listen(port, () => {
  console.info(`Aksel sandbox listening on port ${port}`);
});

/* Nais stops routing traffic before SIGTERM, so we only need to finish in-flight requests. */
function shutdown() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
