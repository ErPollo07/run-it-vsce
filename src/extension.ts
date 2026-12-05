import * as vscode from 'vscode';
import { RunItWebview } from './runit_view';
import Entry from './models/entry';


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
      vscode.window.showInformationMessage('Refresh: da implementare');
    })
  );

  const provider = new RunItWebview(context.extensionUri);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      RunItWebview.viewType,
      provider
    )
  );

  var entryList: Entry[] = readCommandsFromFile();
}


/**
 * Read the commands saved in .vscode/runitcommands.json and return a list of Entry.
 * The json file is structured like this:
 * ```json
 * {
 *   [
 *     {
 *       "name": "<name>",
 *       "type": "<Path|Command>",
 *       "content": "<content>"
 *     },
 *     ...
 *   ]
 * }
 * ```
 *
 * @returns a list of Entry.
 */
function readCommandsFromFile(): Entry[] {
  return [];
}

export function deactivate() {}
