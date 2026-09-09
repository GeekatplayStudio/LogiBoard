#!/usr/bin/env node

/**
 * LogiBoard Standalone Desktop Supervisor
 * Starts the FastAPI backend (:8000) and Next.js frontend (:3000),
 * then opens the LogiBoard Studio in standalone desktop app window mode.
 */

const { spawn, exec } = require("child_process");
const http = require("http");
const path = require("path");
const fs = require("fs");

const ROOT_DIR = path.resolve(__dirname, "..");
let backendProcess = null;
let frontendProcess = null;

function log(msg) {
  console.log(`[LogiBoard Launcher] ${msg}`);
}

function checkPort(port, path = "/") {
  return new Promise((resolve) => {
    const req = http.get({ hostname: "localhost", port, path, timeout: 1500 }, (res) => {
      resolve(res.statusCode >= 200 && res.statusCode < 500);
    });
    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForServer(port, name, maxRetries = 20) {
  for (let i = 0; i < maxRetries; i++) {
    const ok = await checkPort(port);
    if (ok) return true;
    await new Promise((r) => setTimeout(r, 600));
  }
  return false;
}

function openDesktopAppWindow(url) {
  log(`Opening LogiBoard Studio Desktop Window (${url})...`);
  const isWin = process.platform === "win32";

  if (isWin) {
    // Try Edge/Chrome in --app mode (dedicated window without URL bar)
    const commands = [
      `start msedge.exe --app=${url}`,
      `start chrome.exe --app=${url}`,
      `start "" "${url}"`,
    ];

    exec(commands[0], (err) => {
      if (err) {
        exec(commands[1], (err2) => {
          if (err2) exec(commands[2]);
        });
      }
    });
  } else {
    exec(`xdg-open "${url}" || open "${url}"`);
  }
}

async function start() {
  log("Starting LogiBoard Visual Algorithm Studio in Standalone Mode...");

  // 1. Start Python Backend (:8000)
  const pythonPath = fs.existsSync(path.join(ROOT_DIR, "backend", ".venv", "Scripts", "python.exe"))
    ? path.join(ROOT_DIR, "backend", ".venv", "Scripts", "python.exe")
    : "python";

  log(`Launching backend engine with ${pythonPath}...`);
  backendProcess = spawn(pythonPath, ["-m", "uvicorn", "backend.main:app", "--port", "8000", "--host", "127.0.0.1"], {
    cwd: ROOT_DIR,
    stdio: "inherit",
    shell: true,
  });

  // 2. Start Next.js Frontend (:3000)
  log("Launching Next.js frontend on :3000...");
  frontendProcess = spawn("npx", ["next", "start", "-p", "3000"], {
    cwd: ROOT_DIR,
    stdio: "inherit",
    shell: true,
  });

  log("Waiting for services to become ready...");
  const backendReady = await waitForServer(8000, "Backend");
  const frontendReady = await waitForServer(3000, "Frontend");

  if (backendReady && frontendReady) {
    log("All services operational!");
    openDesktopAppWindow("http://localhost:3000");
  } else {
    log("Warning: One or more services took longer than expected to report ready.");
    openDesktopAppWindow("http://localhost:3000");
  }
}

function cleanup() {
  log("Shutting down LogiBoard standalone services...");
  if (backendProcess) backendProcess.kill();
  if (frontendProcess) frontendProcess.kill();
  process.exit(0);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

start();
