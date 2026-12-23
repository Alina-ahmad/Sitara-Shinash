import { test } from "node:test";
import assert from "node:assert/strict";
import { BinarySearchTree } from "../src/lib/dsa/BinarySearchTree";

function sample() {
  const tree = new BinarySearchTree<string>();
  tree.insert(1.64, "Bellatrix");
  tree.insert(0.13, "Rigel");
  tree.insert(2.23, "Mintaka");
  tree.insert(0.5, "Betelgeuse");
  tree.insert(1.69, "Alnilam");
  return tree;
}

test("in-order traversal lists brightest first", () => {
  assert.deepEqual(sample().inOrder(), [
    "Rigel", "Betelgeuse", "Bellatrix", "Alnilam", "Mintaka",
  ]);
});

test("range query includes both limits", () => {
  assert.deepEqual(sample().range(0.5, 1.69).results, [
    "Betelgeuse", "Bellatrix", "Alnilam",
  ]);
});

test("search handles duplicates and missing keys", () => {
  const tree = sample();
  tree.insert(0.13, "Twin");
  assert.deepEqual(tree.search(0.13), ["Rigel", "Twin"]);
  assert.deepEqual(tree.search(9), []);
  assert.equal(tree.size, 6);
});