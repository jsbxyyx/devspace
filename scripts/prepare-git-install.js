import { spawnSync } from "node:child_process";

const packageManager = process.platform === "win32" ? "npx.cmd" : "npx";
const shell = process.platform === "win32";

function runPnpm(args) {
  const result = spawnSync(
    packageManager,
    ["--yes", "pnpm@8.15.9", ...args],
    { stdio: "inherit", shell },
  );

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

// npm's Git dependency preparation does not consistently expose dev binaries
// on Windows. Reinstall from the repository's lockfile before building.
// Ignore install scripts here to avoid recursively invoking this prepare hook.
// Rebuild only the dependencies explicitly allowed by pnpm-workspace.yaml.
runPnpm(["install", "--frozen-lockfile", "--ignore-scripts"]);
runPnpm(["rebuild", "esbuild", "koffi"]);
runPnpm(["run", "build"]);
