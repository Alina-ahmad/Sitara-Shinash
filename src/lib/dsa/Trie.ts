//made for events to be sreached by prefix eg: ju with jupiter

import { HashTable } from "./HashTable";

type Node = {
  children: HashTable<Node>; // one child per next letter
  ids: number[];             // items with a word that starts with this path
};

const createNode = (): Node => ({ children: new HashTable<Node>(5), ids: [] });

/** Prefix tree for search-as-you-type. */
export class Trie {
  private root = createNode();

  insert(word: string, id: number): void {
    let node = this.root;
    for (const letter of word.toLowerCase()) {
      let next = node.children.get(letter);
      if (!next) {
        next = createNode();
        node.children.set(letter, next);
      }
      node = next;
      if (node.ids[node.ids.length - 1] !== id) node.ids.push(id);
    }
  }

  /** Ids of items that have a word starting with the prefix. O(length of prefix). */
  search(prefix: string): number[] {
    let node = this.root;
    for (const letter of prefix.toLowerCase()) {
      const next = node.children.get(letter);
      if (!next) return [];
      node = next;
    }
    return node.ids;
  }
}