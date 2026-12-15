import * as vscode from "vscode";
import * as fs from "fs";
import { getEntries, onDidChangeEntries, onReloadEntries } from "./entry_store";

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
        vscode.Uri.joinPath(
          this._extensionUri,
          "node_modules",
          "@vscode",
          "codicons",
          "dist",
        ),
        vscode.Uri.joinPath(
          this._extensionUri,
          "node_modules",
          "sortablejs",
          "modular",
        ),
      ],
    };

    // Set the HTML content
    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    // When the list changes, send it to the webview.
    // The listener is removed when the view is closed, otherwise it would pile up.
    const changeListener = onDidChangeEntries((entryList) => {
      webviewView.webview.postMessage({ type: "entries", list: entryList });
    });
    webviewView.onDidDispose(() => changeListener.dispose());

    const reloadListener = onReloadEntries((entryList) => {
      webviewView.webview.postMessage({ type: "entries", list: entryList });
    });
    webviewView.onDidDispose(() => reloadListener.dispose());

    // When the user changes runit.showShortcuts, update the webview
    const configListener = vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("runit.showShortcuts")) {
        webviewView.webview.postMessage({
          type: "settings",
          showShortcuts: getShowShortcuts(),
        });
      }
    });
    webviewView.onDidDispose(() => configListener.dispose());

    // Handle messages from the webview
    webviewView.webview.onDidReceiveMessage((message) => {
      var entryName = "";

      switch (message.type) {
        case "ready":
          // The webview script is loaded and listening: now the settings and the first list can be sent
          webviewView.webview.postMessage({
            type: "settings",
            showShortcuts: getShowShortcuts(),
          });
          webviewView.webview.postMessage({
            type: "entries",
            list: getEntries(),
          });
          break;
        case "run":
          entryName = message.text;
          if (entryName === undefined) {
            break;
          }

          vscode.commands.executeCommand("runit.run", entryName);
          break;
        case "delete":
          entryName = message.text;
          if (entryName === undefined) {
            break;
          }

          vscode.commands.executeCommand("runit.delete", entryName);
          break;
        case "edit":
          entryName = message.text;
          if (entryName === undefined) {
            break;
          }

          vscode.commands.executeCommand("runit.edit", entryName);
          break;
        case "move":
          const oldI: number = message.oldIndex;
          const newI: number = message.newIndex;

          vscode.commands.executeCommand("runit.move", oldI, newI);
          break;
        case "contentChange":
          entryName = message.entryName;
          const value = message.value;

          vscode.commands.executeCommand(
            "runit.contentChange",
            entryName,
            value,
          );
          break;
        case "info":
          vscode.window.showInformationMessage(message.text);
          break;
      }
    });
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    const htmlPath = vscode.Uri.joinPath(
      this._extensionUri,
      "media",
      "runit.html",
    );
    const html = fs.readFileSync(htmlPath.fsPath, "utf8");

    // La webview non può caricare percorsi su disco: vanno convertiti in URI webview
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "media", "runit.css"),
    );
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "out", "webview", "main.js"),
    );

    const codiconsUri = webview.asWebviewUri(
      vscode.Uri.joinPath(
        this._extensionUri,
        "node_modules",
        "@vscode",
        "codicons",
        "dist",
        "codicon.css",
      ),
    );

    // ES module version of SortableJS (the default "main" file is not an ES module)
    const sortableUri = webview.asWebviewUri(
      vscode.Uri.joinPath(
        this._extensionUri,
        "node_modules",
        "sortablejs",
        "modular",
        "sortable.esm.js",
      ),
    );

    const values: Record<string, string> = {
      cspSource: webview.cspSource,
      nonce: getNonce(),
      styleUri: styleUri.toString(),
      scriptUri: scriptUri.toString(),
      codiconsUri: codiconsUri.toString(),
      sortableUri: sortableUri.toString(),
    };

    return html.replace(/\{\{(\w+)\}\}/g, (match, key) => values[key] ?? match);
  }
}

function getNonce(): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let nonce = "";
  for (let i = 0; i < 32; i++) {
    nonce += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return nonce;
}

/** Value of the runit.showShortcuts setting (default: true). */
function getShowShortcuts(): boolean {
  return vscode.workspace
    .getConfiguration("runit")
    .get<boolean>("showShortcuts", true);
}
