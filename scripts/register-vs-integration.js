#!/usr/bin/env node

/**
 * Visual Studio & Windows Context Menu Integrator for LogiBoard
 * Registers "Analyze in LogiBoard" into Windows Explorer context menus and
 * outputs Visual Studio External Tools setup configurations.
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const scriptPath = path.join(ROOT_DIR, "scripts", "analyze-in-logiboard.js").replace(/\\/g, "\\\\");
const nodePath = process.execPath.replace(/\\/g, "\\\\");

console.log("\n==================================================================");
console.log("   LogiBoard Visual Studio & Windows Environment Integrator       ");
console.log("==================================================================\n");

// 1. Generate Windows Registry File for File Context Menu
const regContent = `Windows Registry Editor Version 5.00

; LogiBoard "Analyze in LogiBoard" Context Menu for Code Files
[HKEY_CLASSES_ROOT\\*\\shell\\AnalyzeInLogiBoard]
@="Analyze in LogiBoard"
"Icon"="${nodePath}"

[HKEY_CLASSES_ROOT\\*\\shell\\AnalyzeInLogiBoard\\command]
@="\\"${nodePath}\\" \\"${scriptPath}\\" \\"%1\\""
`;

const regPath = path.join(ROOT_DIR, "dist", "register-context-menu.reg");
fs.mkdirSync(path.dirname(regPath), { recursive: true });
fs.writeFileSync(regPath, regContent, "utf-8");
console.log(`[+] Generated Windows Explorer Context Menu Registry file: ${regPath}`);

// 2. Generate Visual Studio External Tools Instructions
const vsInstructions = `
==================================================================
   Visual Studio Integration Instructions
==================================================================
To add LogiBoard directly into Visual Studio (2019 / 2022 / etc.):

1. Open Visual Studio.
2. Go to: Tools -> External Tools... -> Click "Add"
3. Configure the following fields:
   - Title:        Analyze in LogiBoard
   - Command:      ${process.execPath}
   - Arguments:    "${path.join(ROOT_DIR, "scripts", "analyze-in-logiboard.js")}" "$(ItemPath)"
   - Initial dir:  $(ItemDir)
   - [x] Use Output window
4. Click "OK".

Now you can right-click any file in Visual Studio Solution Explorer
or press your assigned shortcut to instantly analyze the code in LogiBoard!
==================================================================
`;

const vsGuidePath = path.join(ROOT_DIR, "dist", "VISUAL_STUDIO_SETUP.txt");
fs.writeFileSync(vsGuidePath, vsInstructions, "utf-8");
console.log(`[+] Generated Visual Studio setup guide: ${vsGuidePath}`);

// 3. Attempt to register context menu if running with administrator rights
if (process.platform === "win32") {
  try {
    console.log("[*] Registering Explorer context menu via reg.exe...");
    execSync(`reg import "${regPath}"`, { stdio: "inherit" });
    console.log("[✓] Successfully registered 'Analyze in LogiBoard' in Windows context menu!");
  } catch {
    console.log("[!] Note: Run 'register-context-menu.reg' as Administrator to enable the Explorer right-click menu.");
  }
}

console.log("\n[✓] Integration configuration complete.\n");
