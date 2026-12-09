class Entry {
  private _name: string;
  private _type: EntryType;
  private _content: string;

  constructor(name: string, type: EntryType, content: string) {
    this._name = name.trim();
    this._type = type;
    this._content = content.trim();
  }

  set name(n: string) {
    this._name = n.trim();
  }

  get name() {
    return this._name;
  }

  set type(t: EntryType) {
    this._type = t;
  }

  get type() {
    return this._type;
  }

  set content(c: string) {
    this._content = c.trim();
  }

  get content() {
    return this._content;
  }

  /**
   * Create a clone of the object.
   *
   * @returns A clone of the class
   */
  clone(): Entry {
    return new Entry(this.name, this.type, this._content);
  }

  /**
   * Verify if two instance of the Entry class are equal by comparing the names.
   *
   * @param other the entry object to evaluate.
   * @returns true if the name of this object and the other object are equal.
   */
  equals(other: Entry): boolean {
    return this.name === other.name;
  }

  hash() {
    // TODO Not implemented
  }

  toString(): string {
    return `{ name: ${this.name}, type: ${this.type}, content: ${this.content}}`;
  }
}


export enum EntryType {
  Path = "Path",
  Command = "Command",
  Undefined = "Undefined",
}

export function resolveEntryType(s: string): EntryType {
  if (s === "Path") {
    return EntryType.Path;
  } else if (s === "Command") {
    return EntryType.Command;
  } else {
    return EntryType.Undefined;
  }
}

export default Entry;
