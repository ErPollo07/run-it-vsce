class Entry {
  private _name: string;
  private _content: string;

  constructor(name: string, content: string) {
    this._name = name.trim();
    this._content = content.trim();
  }

  set name(n: string) {
    this._name = n.trim();
  }

  get name() {
    return this._name;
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
    return new Entry(this.name, this._content);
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
    return `{ name: ${this.name}, content: ${this.content}}`;
  }
}


export default Entry;
