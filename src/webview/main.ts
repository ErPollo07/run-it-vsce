import Sortable from 'sortablejs';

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

var sortable_entry_list = document.getElementById("entry-list")!;
var sortable = Sortable.create(sortable_entry_list, {
  handle: ".handle",
  onEnd: (evt) => {
    vscode.postMessage({ type: 'move', oldIndex: evt.oldIndex, newIndex: evt.newIndex });
  }
});

// One listener on the container (event delegation): it also works for the cards
// created later with innerHTML, which would not have their own listeners
// Run
document.getElementById('entry-list')?.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('.run-btn');
  if (!button) { return; }

  const commandName = button.dataset.name;
  vscode.postMessage({ type: 'run', text: commandName});
});

// Delete
document.getElementById('entry-list')?.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('.delete-btn');
  if (!button) { return; }

  const commandName = button.dataset.name;
  vscode.postMessage({ type: 'delete', text: commandName});
});

// Edit
document.getElementById('entry-list')?.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('.edit-btn');
  if (!button) { return; }

  const commandName = button.dataset.name;
  vscode.postMessage({ type: 'edit', text: commandName});
});

// Input
// 'change' instead of 'input': it fires when the user confirms (Enter or leaving the field),
// not at every key. Each message rewrites settings.json and redraws the list,
// and redrawing replaces the input element, so with 'input' the focus was lost at every character
document.getElementById('entry-list')?.addEventListener('change', (event) => {
  const input = (event.target as HTMLElement).closest<HTMLInputElement>('.content');
  if (!input) { return; }

  const entryName = input?.dataset.name;
  const value = input?.value;

  vscode.postMessage({ type: 'contentChange', entryName: entryName, value: value});
});

document.getElementById('entry-list')?.addEventListener('input', (event) => {
  const select = (event.target as HTMLElement).closest<HTMLButtonElement>('.typeSelector');
  if (!select) { return; }

  const entryName = select?.dataset.name;
  const value = select?.value;
  if (value === undefined) { return; }


  vscode.postMessage({ type: 'typeChange', entryName: entryName, typeValue: value});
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
    const name = escapeHtml(entry._name);
    const content = escapeHtml(entry._content);
    const selected = (type: string) => (entry._type === type ? 'selected' : '');

    return `
      <div class="card" data-name="${name}">
        <button class="handle" title="Drag" aria-label="Drag"><span class="codicon codicon-gripper"></span></button>
        <div class="cardin">
          <div class="name-container">
            <span class="name">${name}</span>
            <div>
            <button class="edit-btn" data-name="${name}"><span class="codicon codicon-edit-compact"></span></button>
            <button class="run-btn" data-name="${name}" title="Run" aria-label="Run"><span class="codicon codicon-run-compact"></span></button>
            <button class="delete-btn" data-name="${name}" title="Delete" aria-label="Delete"><span class="codicon codicon-trash"></span></button>
            </div>
          </div>
          <div class="subcard">
            <select class="typeSelector" data-name="${name}">
              <option value="${EntryType.Path}" ${selected(EntryType.Path)}>${EntryType.Path}</option>
              <option value="${EntryType.Command}" ${selected(EntryType.Command)}>${EntryType.Command}</option>
            </select>
            <input type="text" class="content" value="${content}" data-name="${name}"/>
          </div>
        </div>
      </div>
    `;
  });

  document.getElementById("entry-list")!.innerHTML = html.join("");
}

/** Escape the characters that have a meaning in HTML (e.g. a " in a name would close the value attribute) */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}


// Tell the extension the listener is ready: messages sent before this point would be lost
vscode.postMessage({ type: 'ready' });
