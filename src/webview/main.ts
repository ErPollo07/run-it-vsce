// Fornita da VS Code dentro la webview; si può chiamare una sola volta
declare function acquireVsCodeApi(): {
  postMessage(message: unknown): void;
  getState(): unknown;
  setState(state: unknown): void;
};

const vscode = acquireVsCodeApi();

type Entry = {
  _name: string,
  _type: "Path" | "Command",
  _content: string,
}

const EntryType = {
  Path: "Path",
  Command: "Command"
};

document.getElementById('run-btn')?.addEventListener('click', (btn) => {
  const mess = "Pressed button: " + document.getElementById('run-btn')?.ariaLabel;
  vscode.postMessage({ type: 'info', text: mess });
});

// Messaggi inviati dall'estensione con webview.postMessage(...)
window.addEventListener('message', (event) => {
  const message = event.data;

  switch (message.type) {
    case 'entries': {
      const res: Entry[] = message.list;
      generateList(res);
      break;
    }
  }
});


/**
 * Change the list of the element with id="entry-list"
 *
 * @param entryList The list to display
 */
function generateList(entryList: Entry[]) {
  const html = entryList.map((entry) => {
    return `
      <div key="${entry._name}" class="card">
        <input type="text" id="name" value="negro" />
        <div class="subcard">
          <select id="choice">
            <option value="${EntryType.Path}">${EntryType.Path}</option>
            <option value="${EntryType.Path}">${EntryType.Path}</option>
          </select>
          <input type="text" />
          <button id="run-btn" aria-label="entry._name">Run</button>
          <button class="handle">Handle</button>
        </div>
      </div>
    `;
  });

  document.getElementById("entry-list")!.innerHTML = html.join("");
}


// Tell the extension the listener is ready: messages sent before this point would be lost
vscode.postMessage({ type: 'ready' });
