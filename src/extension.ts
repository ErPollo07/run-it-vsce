import * as vscode from 'vscode';
import { RunItWebview } from './runit_view';
import { getEntries, reloadEntries, removeEntry, setEntries } from './entry_store';
import Entry, { EntryType } from './models/entry';

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand('runit.ping', () => {
    vscode.window.showInformationMessage('Pong');
	});

	context.subscriptions.push(disposable);

  // Azioni nell'intestazione della view (vedi "menus" > "view/title" nel package.json)
  context.subscriptions.push(
    vscode.commands.registerCommand('runit.save', () => {
      vscode.window.showInformationMessage('Saved the current commands to file successfully');
    }),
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
      vscode.window.showErrorMessage(`Run: not implemented yet. Entry name ${entryName}`);
    }),
    vscode.commands.registerCommand('runit.delete', async (entryName: string) => {
      removeEntry(entryName);

      vscode.window.showErrorMessage(`RunIt Delete: Entry ${entryName} sussecfully deleted.`);
    }),
    vscode.commands.registerCommand('runit.edit', async (entryName: string) => {
      vscode.window.showErrorMessage(`Edit: not implemented yet. EntryName: ${entryName}`);
    }),
  );

  const provider = new RunItWebview(context.extensionUri);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      RunItWebview.viewType,
      provider
    )
  );

  reloadEntries();
}


export function deactivate() {}
