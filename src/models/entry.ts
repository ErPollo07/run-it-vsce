export enum EntryType {
  Path = "Path",
  Command = "Command",
}

class Entry {
  private _name: string;
  private _type: EntryType;
  private _content: string;

  constructor(name: string, type: EntryType, content: string) {
    this._name = name;
    this._type = type;
    this._content = content;
  }

  set name(n: string) {
    this._name = n;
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
    this._content = c;
  }

  get content() {
    return this._content;
  }

  clone(): Entry {
    return new Entry(this.name, this.type, this._content);
  }

  equals(other: Entry): boolean {
    return this.name === other.name;
  }
}


export default Entry;
