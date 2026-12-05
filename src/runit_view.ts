import * as vscode from "vscode";
import * as fs from "fs";

export class RunItWebview implements vscode.WebviewViewProvider {
  public static readonly viewType = "runit.mainView";
  
  private _view?: vscode.WebviewView;

  constructor(private readonly _extensionUri: vscode.Uri) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken,
  ) {
    this._view = webviewView;

    // Configure the webview
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.joinPath(this._extensionUri, "media"),
        vscode.Uri.joinPath(this._extensionUri, "out", "webview"),
      ],
    };

    // Set the HTML content
    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    // Handle messages from the webview
    webviewView.webview.onDidReceiveMessage((message) => {
      vscode.window.showInformationMessage(message.text);
    });
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    const htmlPath = vscode.Uri.joinPath(this._extensionUri, "media", "runit.html");
    const html = fs.readFileSync(htmlPath.fsPath, "utf8");

    // La webview non può caricare percorsi su disco: vanno convertiti in URI webview
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "media", "runit.css"),
    );
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "out", "webview", "main.js"),
    );

    const values: Record<string, string> = {
      cspSource: webview.cspSource,
      nonce: getNonce(),
      styleUri: styleUri.toString(),
      scriptUri: scriptUri.toString(),
    };

    return html.replace(/\{\{(\w+)\}\}/g, (match, key) => values[key] ?? match);
  }
}

function getNonce(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let nonce = "";
  for (let i = 0; i < 32; i++) {
    nonce += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return nonce;
}
