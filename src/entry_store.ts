import * as vscode from "vscode";
import Entry, { EntryType } from "./models/entry";

// State of the module: only one copy exists, shared with anyone who import this file
export let entries: Entry[] = [];

const changeEmitter = new vscode.EventEmitter<readonly Entry[]>();
const reloadEmitter = new vscode.EventEmitter<readonly Entry[]>();

/** Fire every time the commands list change */
export const onDidChangeEntries = changeEmitter.event;
export const onReloadEntries = reloadEmitter.event;

/* Return the list of commands */
export function getEntries(): readonly Entry[] {
  return entries;
}

export function getSingle(name: string): Entry | undefined {
  const e = entries.find((entry) => entry.name === name);
  return e?.clone();
}

export function getIndex(name: string): number {
  return entries.findIndex((e) => e.name === name);
}

export function getFromIndex(index: number): Entry {
  return entries[index];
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

export function move(oldIndex: number, newIndex: number) {
  if (oldIndex > newIndex) {
    const oldIndexEntry = entries[oldIndex].clone();

    // Shift the elements between newIndex and oldIndex one position to the right
    for (var i = oldIndex; i > newIndex; i--) {
      entries[i] = entries[i - 1];
    }

    overwriteEntry(oldIndexEntry, newIndex);
  } else if (oldIndex < newIndex) {
    const oldIndexEntry = entries[oldIndex].clone();

    // Shift the elements between oldIndex and newIndex one position to the left
    for (var i = oldIndex; i < newIndex; i++) {
      entries[i] = entries[i + 1];
    }

    overwriteEntry(oldIndexEntry, newIndex);
  }
}

/** Reload commands from .vscode/settings.json. */
export async function reloadEntries() {
  entries = await readCommandsFromFile();
  reloadEmitter.fire(entries);
}

export function removeEntry(name: string) {
  const filtered = entries.filter((e) => e.name !== name);
  setEntries(filtered);
}

/** Save the list in .vscode/settings.json. */
export async function saveEntries() {
  const value = entries.map((e) => ({
    name: e.name,
    type: e.type.toString(),
    content: e.content,
  }));

  await vscode.workspace
    .getConfiguration("runit")
    .update("commands", value, vscode.ConfigurationTarget.Workspace);
}

/**
 * Read the commands saved in .vscode/settings.json and return a list of Entry.
 * The json file is structured like this:
 * ```json
 * {
 *   ...
 *   "runit".commands": [
 *      {
 *        "name": "<name>",
 *        "type": "<Path|Command>",
 *        "content": "<content>"
 *      },
 *      ...
 *   ],
 *   ...
 * }
 * ```
 *
 * @returns a list of Entry.
 */
function readCommandsFromFile(): Entry[] {
  const v = vscode.workspace
    .getConfiguration("runit")
    .inspect<Entry[]>("commands")?.workspaceValue;

  if (v === undefined) {
    return [];
  }

  const entryList = v.map((entry) => {
    return new Entry(entry.name, entry.type, entry.content);
  });

  return entryList;
}
