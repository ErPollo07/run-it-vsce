// Fornita da VS Code dentro la webview; si può chiamare una sola volta
declare function acquireVsCodeApi(): {
  postMessage(message: unknown): void;
  getState(): unknown;
  setState(state: unknown): void;
};

const vscode = acquireVsCodeApi();

document.getElementById('ping')?.addEventListener('click', () => {
  vscode.postMessage({ text: 'Ping dalla webview' });
});

// Messaggi inviati dall'estensione con webview.postMessage(...)
window.addEventListener('message', (event) => {
  console.log('Messaggio dall\'estensione:', event.data);
});
