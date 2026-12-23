import { test } from "node:test";
import assert from "node:assert/strict";
import { HashTable } from "../src/lib/dsa/HashTable";

test("insert, update and delete", () => {
  const t = new HashTable<number>();
  t.set("sirius", 1);
  t.set("sirius", 2);
  assert.equal(t.get("sirius"), 2);
  assert.equal(t.size, 1);
  assert.equal(t.delete("sirius"), true);
  assert.equal(t.delete("sirius"), false);
  assert.equal(t.get("sirius"), undefined);
});

test("handles collisions and resizing", () => {
  const t = new HashTable<number>(1);
  for (let i = 0; i < 500; i++) t.set(`star-${i}`, i);
  assert.equal(t.size, 500);
  for (let i = 0; i < 500; i++) assert.equal(t.get(`star-${i}`), i);
});