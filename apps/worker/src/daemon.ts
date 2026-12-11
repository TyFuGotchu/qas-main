import { logEvent } from "../../../packages/core/src/log";
import { runTick } from "./tick";

export async function runDaemon(): Promise<void> {
  let stopped = false;
  const stop = () => {
    stopped = true;
    logEvent("daemon_stopping");
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  logEvent("daemon_started", { mode: "daemon" });
  while (!stopped) {
    await runTick();
    if (stopped) break;
    await new Promise((resolve) => setTimeout(resolve, 5_000));
  }
  logEvent("daemon_stopped");
}
