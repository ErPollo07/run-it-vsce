import * as vscode from 'vscode';
import { RunItWebview } from './runit_view';
import { getEntries, getIndex, getSingle, move, onDidChangeEntries, onReloadEntries, overwriteEntry, reloadEntries, removeEntry, saveEntries, setEntries } from './entry_store';
import Entry, { EntryType, resolveEntryType } from './models/entry';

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
        title: 'New command (1/3)',
        prompt: 'Command name',
        validateInput: (v) => vname(v),
      });
      if (name === undefined) { return; } // Esc

      // Get
      const type = await vscode.window.showQuickPick(
        [
          { label: 'Path', description: 'Path to a script (.sh, .ps1)', value: EntryType.Path },
          { label: 'Command', description: 'Terminal command', value: EntryType.Command },
        ],
        { title: 'New Command (2/3)', placeHolder: 'Chose the type' },
      );
      if (!type) { return; }

      const content = await vscode.window.showInputBox({
        title: 'New Command (3/3)',
        prompt: type.value === EntryType.Path ? 'Path of the script' : 'Command to execute',
      });
      if (content === undefined) { return; }

      setEntries([...getEntries(), new Entry(name, type.value, content)]);
    }),
    vscode.commands.registerCommand('runit.run', async (entryName: string) => {
      const entry = getSingle(entryName);
      if (entry === undefined) { return; }

      const terminal = vscode.window.createTerminal("RunIt terminal", "cwd");

      terminal.show();
      terminal.sendText(entry.content, true);
    }),
    vscode.commands.registerCommand('runit.delete', async (entryName: string) => {
      removeEntry(entryName);

      vscode.window.showErrorMessage(`RunIt Delete: Entry ${entryName} sussecfully deleted.`);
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

      vscode.window.showErrorMessage(`Edit`);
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
    vscode.commands.registerCommand('runit.typeChange', (entryName: string, type: string) => {
      const e = getSingle(entryName);
      if (e === undefined) { return; }

      const i = getIndex(entryName);

      e!.type = resolveEntryType(type);

      vscode.window.showInformationMessage(`Entry '${e.name}' has changed into '${e.type}'`);

      overwriteEntry(e, i);
    }),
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


export function deactivate() {}
