#!/usr/bin/env node
import { runMcpCli } from "../dist/mcp/Index.js";

const result = await runMcpCli(process.argv.slice(2));
if (result.mode === "help") {
  process.exit(result.exitCode);
}

const shutdown = async () => {
  try {
    await result.close();
  } finally {
    process.exit(0);
  }
};

process.once("SIGINT", () => {
  void shutdown();
});
process.once("SIGTERM", () => {
  void shutdown();
});
