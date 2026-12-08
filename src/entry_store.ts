import * as vscode from 'vscode';
import Entry, { EntryType } from './models/entry';

// State of the module: only one copy exists, shared with anyone who import this file
export let entries: Entry[] = [];

const changeEmitter = new vscode.EventEmitter<readonly Entry[]>();

/** Fire every time the commands list change */
export const onDidChangeEntries = changeEmitter.event;

/* Return the list of commands */
export function getEntries(): readonly Entry[] {
  return entries;
}

export function getSingle(name: string): Entry | undefined {
  const e = entries.find(entry => entry.name === name);
  return e?.clone();
}

export function getIndex(name: string): number {
  return entries.findIndex(e => e.name === name);
}

/** Overwrite the list and worn who listen onDidChangeEntries. */
export function setEntries(newEntries: Entry[]) {
  entries = newEntries;
  changeEmitter.fire(entries);
}

export function overwriteEntry(entry: Entry, index: number) {
  entries[index] = entry;
  changeEmitter.fire(entries);
}

/** Reload commands from .vscode/settings.json. */
export function reloadEntries() {
  setEntries(readCommandsFromFile());
}

export function removeEntry(name: string) {
  const filtered = entries.filter((e) => e.name !== name);
  setEntries(filtered);
}

/** Save the list in .vscode/settings.json. */
export function saveEntries() {
  writeCommandsToFile(entries);
}

/**
 * Read the commands saved in .vscode/settings.json and return a list of Entry.
 * The json file is structured like this:
 * ```json
 * {
 *   ...
 *   "runit": {
 *    "commands": [
 *       {
 *         "name": "<name>",
 *         "type": "<Path|Command>",
 *         "content": "<content>"
 *       },
 *       ...
 *     ]
 *   },
 *   ...
 * }
 * ```
*
* @returns a list of Entry.
*/
function readCommandsFromFile(): Entry[] {
  // TODO: read from .vscode/settings.json. Test data for now:
  return [
    new Entry("comando 1", EntryType.Path, "test.sh"),
    new Entry("comando 2", EntryType.Path, "folder/test.sh"),
    new Entry("comando 3", EntryType.Command, "echo 'Hello World!' > file.txt")
  ];
}

/**
 * Save the entries passed as parameter in the file `.vscode/settings.json`.
*
* @param entries list of commands to save
*/
function writeCommandsToFile(entries: Entry[]) {

}
