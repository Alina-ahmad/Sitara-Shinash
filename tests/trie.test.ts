import { test } from "node:test";
import assert from "node:assert/strict";
import { Trie } from "../src/lib/dsa/Trie";

test("finds words by prefix, ignoring case", () => {
  const trie = new Trie();
  trie.insert("Jupiter", 0);
  trie.insert("meteor", 1);
  trie.insert("Mars", 2);
  assert.deepEqual(trie.search("ju"), [0]);
  assert.deepEqual(trie.search("M"), [1, 2]);
  assert.deepEqual(trie.search("venus"), []);
});