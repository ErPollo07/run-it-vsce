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
  _content: string,
}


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

// Messaggi inviati dall'estensione con webview.postMessage(...)
window.addEventListener('message', (event) => {
  const message = event.data;

  switch (message.type) {
    case 'entries': {
      const res: Entry[] = message.list;
      lastEntries = res;
      generateList(res);
      break;
    }
    case 'settings': {
      showShortcuts = message.showShortcuts;
      generateList(lastEntries);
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
  const html = entryList.map((entry, i) => {
    const name = escapeHtml(entry._name);
    const content = escapeHtml(entry._content);
    const shortcut = shortcutHtml(i);

    return `
      <div class="card" data-name="${name}">
        <button class="handle" title="Drag" aria-label="Drag"><span class="codicon codicon-gripper"></span></button>
        <div class="cardin">
          <div class="name-container">
            <div class="title">
              <span class="name" title="${name}">${name}</span>
              ${shortcut}
            </div>
            <div class="actions">
            <button class="edit-btn" data-name="${name}" title="Rename" aria-label="Rename"><span class="codicon codicon-edit-compact"></span></button>
            <button class="run-btn" data-name="${name}" title="Run" aria-label="Run"><span class="codicon codicon-run-compact"></span></button>
            <button class="delete-btn" data-name="${name}" title="Delete" aria-label="Delete"><span class="codicon codicon-trash"></span></button>
            </div>
          </div>
          <input type="text" class="content" value="${content}" data-name="${name}" placeholder="Command to run" spellcheck="false"/>
        </div>
      </div>
    `;
  });

  document.getElementById("entry-list")!.innerHTML = html.join("");
}

// The default shortcuts declared in package.json ("keybindings"): ctrl+k 1 ... ctrl+k 9, cmd+k on macOS.
// The extension API can't read the shortcuts changed by the user, so the default one is always shown.
const SLOT_COUNT = 9;
const IS_MAC = navigator.userAgent.includes('Mac');

// Setting runit.showShortcuts, sent by the extension with a 'settings' message
let showShortcuts = true;
// Last list received, to redraw it when the settings change
let lastEntries: Entry[] = [];

/**
 * Return the HTML of the shortcut label of the command at position `index` (0-based),
 * or an empty string if the command has no shortcut slot.
 */
function shortcutHtml(index: number): string {
  if (!showShortcuts || index >= SLOT_COUNT) { return ''; }

  const slot = index + 1;
  const keys = IS_MAC
    ? `<kbd>⌘</kbd><kbd>K</kbd>`
    : `<kbd>Ctrl</kbd>+<kbd>K</kbd>`;
  const label = IS_MAC ? `⌘K ${slot}` : `Ctrl+K ${slot}`;
  const tooltip = `Default shortcut: ${label}. You can change it in Keyboard Shortcuts (search "RunIt: Run slot ${slot}").`;

  return `<span class="shortcut" title="${escapeHtml(tooltip)}">${keys}<span class="chord-gap"></span><kbd>${slot}</kbd></span>`;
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
