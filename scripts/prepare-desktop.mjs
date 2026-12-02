import { cpSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const destination = resolve(root, "build/app-server");

rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });

// Electron Builder validates links while copying resources. Materializing the
// standalone output avoids broken Next.js dependency links in the app bundle.
cpSync(resolve(root, ".next/standalone"), destination, {
  recursive: true,
  dereference: true,
});
cpSync(resolve(root, ".next/static"), resolve(destination, ".next/static"), {
  recursive: true,
});
cpSync(resolve(root, "public"), resolve(destination, "public"), {
  recursive: true,
});

// electron-builder reserves folders named node_modules and filters them as app
// dependencies. Keep the standalone runtime under a neutral resource name.
renameSync(
  resolve(destination, "node_modules"),
  resolve(destination, "server_modules"),
);
