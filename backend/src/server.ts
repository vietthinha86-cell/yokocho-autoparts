import { warmUpOllamaChatModel } from "./ai/akariAdvisor.ts";
import { createApp } from "./app.ts";
import { loadProjectEnv } from "./envLoader.ts";

// Load backend/.env and override stale OS environment variables
loadProjectEnv(true);

const port = Number(process.env.PORT ?? 4000);
const app = createApp();

const server = app.listen(port, () => {
  console.log(`Akari Yokocho AutoParts API listening on http://localhost:${port}`);
  if (process.env.NODE_ENV !== "production") {
    void warmUpOllamaChatModel();
  }
});

function shutdown(signal: string): void {
  console.log(`Received ${signal}. Closing HTTP server gracefully...`);
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 8_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
