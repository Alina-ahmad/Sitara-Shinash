import { test } from "node:test";
import assert from "node:assert/strict";
import { MinHeap } from "../src/lib/dsa/MinHeap";

test("extracts in ascending order", () => {
  const heap = new MinHeap<number>((n) => n);
  for (const n of [5, 3, 8, 1, 9, 2, 3]) heap.insert(n);
  assert.equal(heap.peek(), 1);
  const out: number[] = [];
  while (heap.size > 0) out.push(heap.extractMin()!);
  assert.deepEqual(out, [1, 2, 3, 3, 5, 8, 9]);
  assert.equal(heap.extractMin(), undefined);
});

test("heapify and smallest keep the heap unchanged", () => {
  const events = [
    { name: "C", date: new Date("2027-03-01") },
    { name: "A", date: new Date("2027-01-01") },
    { name: "B", date: new Date("2027-02-01") },
  ];
  const heap = new MinHeap((e: (typeof events)[number]) => e.date.getTime(), events);
  assert.deepEqual(heap.smallest(2).map((e) => e.name), ["A", "B"]);
  assert.equal(heap.size, 3);
});