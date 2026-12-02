const { app, BrowserWindow, dialog, shell } = require("electron");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");

let mainWindow;
let serverProcess;

function readEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  return Object.fromEntries(
    fs.readFileSync(file, "utf8").split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const separator = line.indexOf("=");
        const key = line.slice(0, separator).trim();
        let value = line.slice(separator + 1).trim();
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
        return [key, value];
      }),
  );
}

function findPort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => resolve(address.port));
    });
  });
}

function waitForHealth(url, timeoutMs = 45_000) {
  const startedAt = Date.now();
  return new Promise((resolve, reject) => {
    const retry = () => Date.now() - startedAt >= timeoutMs
      ? reject(new Error("The local SignTech server did not become ready."))
      : setTimeout(check, 400);
    const check = () => {
      const request = http.get(`${url}/api/health`, (response) => {
        response.resume();
        response.statusCode && response.statusCode < 500 ? resolve() : retry();
      });
      request.on("error", retry);
      request.setTimeout(2_000, () => request.destroy());
    };
    check();
  });
}

async function startServer() {
  const port = await findPort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const serverDirectory = path.join(process.resourcesPath, "app-server");
  const configuredEnv = readEnvFile(path.join(process.resourcesPath, "app.env"));
  const logFile = path.join(app.getPath("logs"), "signtech-server.log");
  const logStream = fs.openSync(logFile, "a");
  serverProcess = spawn(process.execPath, [path.join(serverDirectory, "server.js")], {
    cwd: serverDirectory,
    env: {
      ...process.env, ...configuredEnv,
      ELECTRON_RUN_AS_NODE: "1", NODE_ENV: "production",
      SIGNTECH_DESKTOP: "true", HOSTNAME: "127.0.0.1", PORT: String(port),
      NEXTAUTH_URL: baseUrl, AUTOMATION_BASE_URL: baseUrl,
      NODE_PATH: path.join(serverDirectory, "server_modules"),
    },
    stdio: ["ignore", logStream, logStream],
  });
  serverProcess.once("spawn", () => fs.closeSync(logStream));
  serverProcess.once("exit", (code) => {
    if (code && !app.isQuitting) dialog.showErrorBox(
      "SignTech server stopped", `The local server exited unexpectedly (code ${code}).`);
  });
  await waitForHealth(baseUrl);
  return baseUrl;
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440, height: 920, minWidth: 1024, minHeight: 700,
    title: "SignTech", backgroundColor: "#0f172a", show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith("http://127.0.0.1:")) shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.once("ready-to-show", () => mainWindow.show());
  await mainWindow.loadURL(await startServer());
}

app.whenReady().then(async () => {
  try { await createWindow(); }
  catch (error) {
    dialog.showErrorBox("Unable to start SignTech", error.message);
    app.quit();
  }
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
app.on("before-quit", () => {
  app.isQuitting = true;
  if (serverProcess && !serverProcess.killed) serverProcess.kill("SIGTERM");
});
app.on("window-all-closed", () => app.quit());
