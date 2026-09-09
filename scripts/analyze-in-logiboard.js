#!/usr/bin/env node

/**
 * LogiBoard CLI Bridge for Visual Studio / External Tools
 * Usage:
 *   node scripts/analyze-in-logiboard.js <filepath>
 *
 * In Visual Studio (Tools -> External Tools):
 *   Title: Analyze in LogiBoard
 *   Command: node
 *   Arguments: "D:\Projects\LogiBoard\scripts\analyze-in-logiboard.js" "$(ItemPath)"
 */

const fs = require("fs");
const path = require("path");
const http = require("http");

const filePath = process.argv[2];

if (!filePath) {
  console.error("Error: Please provide a file path to analyze.");
  console.log("Usage: node analyze-in-logiboard.js <path/to/file>");
  process.exit(1);
}

const resolvedPath = path.resolve(filePath);

if (!fs.existsSync(resolvedPath)) {
  console.error(`Error: File not found at '${resolvedPath}'`);
  process.exit(1);
}

const ext = path.extname(resolvedPath).toLowerCase();
const extMap = {
  ".ts": "typescript",
  ".tsx": "typescript",
  ".js": "javascript",
  ".jsx": "javascript",
  ".py": "python",
  ".cpp": "cpp",
  ".c": "c",
  ".cs": "csharp",
  ".go": "go",
  ".rs": "rust",
};

const language = extMap[ext] || "typescript";
const code = fs.readFileSync(resolvedPath, "utf-8");

const payload = JSON.stringify({
  file_path: resolvedPath,
  code: code,
  language: language,
});

const req = http.request(
  {
    hostname: "localhost",
    port: 8000,
    path: "/api/vs-import",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(payload),
    },
  },
  (res) => {
    let body = "";
    res.on("data", (chunk) => (body += chunk));
    res.on("end", () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const json = JSON.parse(body);
        console.log(`\n======================================================`);
        console.log(`[LogiBoard] Successfully analyzed '${path.basename(resolvedPath)}'`);
        console.log(`Language: ${language}`);
        console.log(`Dimensions: ${json.layers ? json.layers.length : 1} layer(s)`);
        console.log(`External Dependencies: ${json.importSummary ? json.importSummary.externalDependencies : 0}`);
        console.log(`Internal Modules: ${json.importSummary ? json.importSummary.internalModules : 0}`);
        console.log(`Contract Stubs: ${json.importSummary ? json.importSummary.contractStubs : 0}`);
        console.log(`\nOpen LogiBoard at http://localhost:3000 to interact with the flow.`);
        console.log(`======================================================\n`);
      } else {
        console.error(`[LogiBoard Error]:`, body);
        process.exit(1);
      }
    });
  }
);

req.on("error", (err) => {
  console.error(`[LogiBoard Bridge Error]: Cannot connect to http://localhost:8000.`);
  console.error(`Please ensure the LogiBoard backend service is running.`);
  console.error(`Details:`, err.message);
  process.exit(1);
});

req.write(payload);
req.end();
