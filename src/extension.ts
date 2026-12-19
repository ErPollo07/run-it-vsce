import * as vscode from 'vscode';
import { RunItWebview } from './runit_view';
import { getEntries, getIndex, getSingle, move, onDidChangeEntries, overwriteEntry, reloadEntries, removeEntry, saveEntries, setEntries, getIndexOf } from './entry_store';
import Entry from './models/entry';

const TERMINAL_NAME = "RunIt";
let runTerminal: vscode.Terminal | undefined;

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand('runit.ping', () => {
    vscode.window.showInformationMessage('Pong');
	});

	context.subscriptions.push(disposable);

  context.subscriptions.push(
    vscode.commands.registerCommand('runit.refresh', () => {
      reloadEntries();
    }),
    vscode.commands.registerCommand('runit.add', async () => {
      const vname = (v: string) => {
        v = v.trim();
        if (v === null || v === "") { return 'The name is mandatory'; }

        if (getEntries().some(entry => entry.name === v)) {
          return 'The name is already taken';
        }

        return null;
      };

      // Get the name
      const name = await vscode.window.showInputBox({
        title: 'New command (1/2)',
        prompt: 'Command name',
        validateInput: (v) => vname(v),
      });
      if (name === undefined) { return; } // Esc


      const content = await vscode.window.showInputBox({
        title: 'New Command (2/2)',
        prompt: 'Command to execute',
      });
      if (content === undefined) { return; }

      setEntries([...getEntries(), new Entry(name, content)]);
    }),
    vscode.commands.registerCommand('runit.run', async (entryName: string) => {
      const entry = getSingle(entryName);
      if (entry === undefined) { return; }

      const terminal = getTerminal();

      terminal.show();
      terminal.sendText(entry.content, true);
    }),
    vscode.commands.registerCommand('runit.delete', async (entryName: string) => {
      removeEntry(entryName);
    }),
    vscode.commands.registerCommand('runit.edit', async (entryName: string) => {
      const vname = (v: string) => {
        const entries = getEntries();

        if (entries.filter(e => e.name === v).length > 0) {
          return 'Name already taken';
        }

        return null;
      };

      const name = await vscode.window.showInputBox({
        title: 'New command name',
        prompt: 'Insert new name for the command',
        validateInput: (v) => vname(v),
      });
      if (name === undefined) { return; }

      const newE = getSingle(entryName);
      const index = getIndex(entryName);
      if (newE === undefined) { return; }

      newE!.name = name;

      overwriteEntry(newE, index);
    }),
    vscode.commands.registerCommand('runit.move', (oldIndex: number, newIndex: number) => {
      move(oldIndex, newIndex);
    }),
    vscode.commands.registerCommand('runit.contentChange', (entryName: string, value: string) => {
      const e = getSingle(entryName);
      if (e === undefined) { return; }

      const i = getIndex(entryName);

      e!.content = value;

      overwriteEntry(e, i);
    }),
  );

  // Register keybindings
  // Slots 1-9, the same numbers used in package.json (runit.runSlot1 ... runit.runSlot9)
  for (let i = 1; i <= 9; i++) {
    context.subscriptions.push(
      vscode.commands.registerCommand(`runit.runSlot${i}`, () => {
        const entry = getIndexOf(i - 1);

        if (!entry) {
          vscode.window.showErrorMessage(`RunIt: No commands registered in slot ${i}`);
          return;
        }

        vscode.commands.executeCommand("runit.run", entry.name);
      })
    );
  }

  // Close terminal if the terminal is closed with the trash icon
  context.subscriptions.push(
    vscode.window.onDidCloseTerminal((t) => {
      if (t === runTerminal) { runTerminal = undefined; }
    })
  );

  // Save entries at every change
  context.subscriptions.push(
    // saveEntries is async: without catch an error would be lost silently
    onDidChangeEntries(() => {
      saveEntries().catch((err) => {
        vscode.window.showErrorMessage(`RunIt: unable to save the commands. ${err}`);
      });
    }),
  );

  const provider = new RunItWebview(context.extensionUri);

  // Register the web view
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      RunItWebview.viewType,
      provider
    )
  );

  reloadEntries();
}

function getTerminal(): vscode.Terminal {
  if (runTerminal && runTerminal.exitStatus === undefined) {
    return runTerminal;
  }

  runTerminal = vscode.window.terminals.find(
    (t) => t.name === TERMINAL_NAME && t.exitStatus === undefined
  ) ??
  vscode.window.createTerminal({
    name: TERMINAL_NAME,
    cwd: vscode.workspace.workspaceFolders?.[0]?.uri
  });

  return runTerminal;
}


export function deactivate() {}
