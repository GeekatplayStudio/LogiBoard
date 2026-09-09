import * as vscode from "vscode";
import * as http from "http";

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand("logiboard.analyzeFile", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showWarningMessage("No active file to analyze in LogiBoard.");
      return;
    }

    const document = editor.document;
    const filePath = document.fileName;
    const code = document.getText();
    const languageId = document.languageId;

    const payload = JSON.stringify({
      file_path: filePath,
      code: code,
      language: languageId,
    });

    const options = {
      hostname: "localhost",
      port: 8000,
      path: "/api/vs-import",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload),
      },
    };

    vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: "Exporting code to LogiBoard Visual Algorithm Studio...",
        cancellable: false,
      },
      () => {
        return new Promise<void>((resolve, reject) => {
          const req = http.request(options, (res) => {
            let data = "";
            res.on("data", (chunk) => (data += chunk));
            res.on("end", () => {
              if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
                vscode.window.showInformationMessage(
                  `Successfully analyzed ${document.fileName.split(/[\\/]/).pop()} in LogiBoard!`
                );
                // Open LogiBoard UI in default browser
                vscode.env.openExternal(vscode.Uri.parse("http://localhost:3000"));
                resolve();
              } else {
                vscode.window.showErrorMessage(`LogiBoard error: ${data}`);
                reject(new Error(data));
              }
            });
          });

          req.on("error", (err) => {
            vscode.window.showErrorMessage(
              `Cannot connect to LogiBoard backend at http://localhost:8000. Is the server running? (${err.message})`
            );
            reject(err);
          });

          req.write(payload);
          req.end();
        });
      }
    );
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}
