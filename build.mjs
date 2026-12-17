import { existsSync, renameSync } from "node:fs";
import { spawnSync } from "node:child_process";
const preview =
  (!process.argv.includes("--server") && existsSync(".openai/hosting.json")) ||
  process.argv.includes("--static");
if (preview) renameSync("src/app/api", "api-stash");
try {
  process.exitCode =
    spawnSync(
      process.execPath,
      ["node_modules/next/dist/bin/next", "build", "--webpack"],
      {
        stdio: "inherit",
        env: { ...process.env, NEXT_PUBLIC_STATIC: preview ? "1" : "0" },
      },
    ).status ?? 1;
} finally {
  if (preview) renameSync("api-stash", "src/app/api");
}
