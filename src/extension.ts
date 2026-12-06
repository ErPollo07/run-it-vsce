import * as vscode from 'vscode';
import { RunItWebview } from './runit_view';
import { reloadEntries } from './entry_store';

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand('runit.ping', () => {
    vscode.window.showInformationMessage('Pong');
	});

	context.subscriptions.push(disposable);

  // Azioni nell'intestazione della view (vedi "menus" > "view/title" nel package.json)
  context.subscriptions.push(
    vscode.commands.registerCommand('runit.confirm', () => {
      vscode.window.showInformationMessage('Confirm: da implementare');
    }),
    vscode.commands.registerCommand('runit.refresh', () => {
      reloadEntries();
    }),
    vscode.commands.registerCommand('runit.add', () => {
      vscode.window.showInformationMessage('Confirm: da implementare');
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
