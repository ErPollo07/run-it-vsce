import * as vscode from 'vscode';
import { RunItWebview } from './runit_view';


export function activate(context: vscode.ExtensionContext) {

	console.log('Congratulations, your extension "runit" is now active!');

	const disposable = vscode.commands.registerCommand('runit.ping', () => {
		vscode.window.showInformationMessage('Pong');
	});

	context.subscriptions.push(disposable);

  const provider = new RunItWebview(context.extensionUri);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      RunItWebview.viewType,
      provider
    )
  );
}

export function deactivate() {}
