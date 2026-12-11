import { logEvent } from "../../../packages/core/src/log";
import { runDaemon } from "./daemon";
import { runTick } from "./tick";

const mode = (process.argv[2] || process.env.WORKER_MODE || "tick").toLowerCase();

if (mode === "daemon") {
  runDaemon().catch((error: unknown) => {
    logEvent("daemon_failed", { message: error instanceof Error ? error.message : "error" });
    process.exitCode = 1;
  });
} else {
  runTick()
    .then((result) => {
      logEvent("tick_finished", result);
    })
    .catch((error: unknown) => {
      logEvent("tick_failed", { message: error instanceof Error ? error.message : "error" });
      process.exitCode = 1;
    });
}
