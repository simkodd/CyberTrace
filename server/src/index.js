import { createApp } from "./app.js";
import { logger } from "./logger.js";

const port = Number(process.env.PORT || 8080);
const app = createApp();

const server = app.listen(port, () => {
  logger.info({ port, version: process.env.APP_VERSION || "dev" }, "CyberTrace API started");
});

// docker stop sends SIGTERM: finish open requests, then exit
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    logger.info({ signal }, "shutting down");
    server.close(() => process.exit(0));
  });
}
