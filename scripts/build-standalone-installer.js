#!/usr/bin/env node

/**
 * Master Single-Command Standalone Installer & Visual Studio Integrator Builder
 *
 * Usage:
 *   npm run build:installer
 *   or: npm run package
 */

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist", "LogiBoard-Standalone");

console.log("\n==========================================================================");
console.log("   LogiBoard Standalone Installer & Visual Studio Integrator Builder     ");
console.log("==========================================================================\n");

function step(msg) {
  console.log(`\n\x1b[36m[*] STEP: ${msg}\x1b[0m`);
}

function success(msg) {
  console.log(`\x1b[32m[✓] ${msg}\x1b[0m`);
}

// 1. Build Next.js Production Bundle
step("Compiling Next.js production bundle (next build)...");
try {
  execSync("npm run build", { cwd: ROOT_DIR, stdio: "inherit" });
  success("Next.js build succeeded.");
} catch (err) {
  console.error("Error building Next.js:", err.message);
  process.exit(1);
}

// 2. Prepare Output Directory
step(`Creating standalone distribution folder at: ${DIST_DIR}`);
fs.mkdirSync(DIST_DIR, { recursive: true });

function copyDirectoryClean(src, dest, ignoreList = []) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });

  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (ignoreList.includes(entry.name)) continue;

    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirectoryClean(srcPath, destPath, ignoreList);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// 3. Copy Production Assets
step("Copying standalone runtime components and server files...");
// Copy .next production folders (skip cache/dev)
const nextDest = path.join(DIST_DIR, ".next");
fs.mkdirSync(nextDest, { recursive: true });
copyDirectoryClean(path.join(ROOT_DIR, ".next", "static"), path.join(nextDest, "static"));
copyDirectoryClean(path.join(ROOT_DIR, ".next", "server"), path.join(nextDest, "server"));
for (const manifest of ["BUILD_ID", "prerender-manifest.json", "routes-manifest.json", "app-build-manifest.json"]) {
  const mfPath = path.join(ROOT_DIR, ".next", manifest);
  if (fs.existsSync(mfPath)) fs.copyFileSync(mfPath, path.join(nextDest, manifest));
}

// Copy public, backend, scripts, extensions
copyDirectoryClean(path.join(ROOT_DIR, "public"), path.join(DIST_DIR, "public"));
copyDirectoryClean(path.join(ROOT_DIR, "backend"), path.join(DIST_DIR, "backend"), [".venv", "__pycache__", ".pytest_cache"]);
copyDirectoryClean(path.join(ROOT_DIR, "scripts"), path.join(DIST_DIR, "scripts"));
copyDirectoryClean(path.join(ROOT_DIR, "extensions"), path.join(DIST_DIR, "extensions"));

// Copy config files
for (const file of ["package.json", "next.config.ts"]) {
  const p = path.join(ROOT_DIR, file);
  if (fs.existsSync(p)) fs.copyFileSync(p, path.join(DIST_DIR, file));
}

success("Runtime files copied.");

// 4. Generate Visual Studio & Windows Context Menu Integrator
step("Generating Visual Studio & Windows Explorer registry integration...");
execSync(`node "${path.join(ROOT_DIR, "scripts", "register-vs-integration.js")}"`, {
  cwd: ROOT_DIR,
  stdio: "inherit",
});

const regSrc = path.join(ROOT_DIR, "dist", "register-context-menu.reg");
const vsSrc = path.join(ROOT_DIR, "dist", "VISUAL_STUDIO_SETUP.txt");
if (fs.existsSync(regSrc)) fs.copyFileSync(regSrc, path.join(DIST_DIR, "register-context-menu.reg"));
if (fs.existsSync(vsSrc)) fs.copyFileSync(vsSrc, path.join(DIST_DIR, "VISUAL_STUDIO_SETUP.txt"));

// 5. Generate Windows Desktop Shortcut Creator (VBScript)
const vbsContent = `
Set oWS = WScript.CreateObject("WScript.Shell")
sLinkFile = oWS.ExpandEnvironmentStrings("%USERPROFILE%\\Desktop\\LogiBoard Studio.lnk")
Set oLink = oWS.CreateShortcut(sLinkFile)
oLink.TargetPath = oWS.CurrentDirectory & "\\Start-LogiBoard.bat"
oLink.WorkingDirectory = oWS.CurrentDirectory
oLink.Description = "LogiBoard Visual Algorithm Studio"
oLink.Save
`;
fs.writeFileSync(path.join(DIST_DIR, "CreateShortcut.vbs"), vbsContent, "utf-8");

// 6. Generate 1-Click Install Script (Install-LogiBoard.bat)
const installBat = `@echo off
title LogiBoard Studio Installer & Visual Studio Integrator
echo ==========================================================================
echo          Installing LogiBoard Studio ^& Visual Studio Integrator
echo ==========================================================================
echo.

set CURRENT_DIR=%~dp0
cd /d "%CURRENT_DIR%"

echo [*] Creating Desktop Shortcut...
cscript //nologo CreateShortcut.vbs
echo [✓] Desktop Shortcut created!

echo.
echo [*] Registering Windows Explorer Context Menu ("Analyze in LogiBoard")...
reg import register-context-menu.reg >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [✓] Windows Context Menu registered successfully!
) else (
    echo [!] Context menu requires admin privileges. Double click register-context-menu.reg as Admin.
)

echo.
echo ==========================================================================
echo [✓] Installation and Visual Studio integration completed!
echo.
echo You can now:
echo 1. Double-click "LogiBoard Studio" on your Desktop to start the application.
echo 2. Right-click any code file in Windows Explorer -> "Analyze in LogiBoard".
echo 3. Configure Visual Studio External Tools using VISUAL_STUDIO_SETUP.txt.
echo ==========================================================================
echo.
pause
`;
fs.writeFileSync(path.join(DIST_DIR, "Install-LogiBoard.bat"), installBat, "utf-8");

// 7. Generate 1-Click Launcher (Start-LogiBoard.bat)
const startBat = `@echo off
title LogiBoard Visual Algorithm Studio
cd /d "%~dp0"
echo Starting LogiBoard Standalone Desktop Studio...
node scripts/start-standalone.js
pause
`;
fs.writeFileSync(path.join(DIST_DIR, "Start-LogiBoard.bat"), startBat, "utf-8");

// Also copy top-level convenience launchers into root dist/ folder
fs.copyFileSync(path.join(DIST_DIR, "Install-LogiBoard.bat"), path.join(ROOT_DIR, "dist", "Install-LogiBoard.bat"));
fs.copyFileSync(path.join(DIST_DIR, "Start-LogiBoard.bat"), path.join(ROOT_DIR, "dist", "Start-LogiBoard.bat"));

console.log("\n==========================================================================");
console.log("   [✓] BUILD COMPLETE! Standalone distribution ready in:                ");
console.log(`   ${DIST_DIR}`);
console.log("==========================================================================");
console.log("   • 1-Click Installer:    dist/Install-LogiBoard.bat                     ");
console.log("   • Standalone Launcher:  dist/Start-LogiBoard.bat                       ");
console.log("   • VS Setup Guide:       dist/VISUAL_STUDIO_SETUP.txt                   ");
console.log("==========================================================================\n");
