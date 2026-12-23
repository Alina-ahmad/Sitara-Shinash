import { test } from "node:test";
import assert from "node:assert/strict";
import { Graph } from "../src/lib/dsa/Graph";

// Sample lines for testing only. The app will load real ones from D3-Celestial.
function sample() {
  const g = new Graph();
  g.addEdge("Betelgeuse", "Bellatrix");
  g.addEdge("Betelgeuse", "Alnitak");
  g.addEdge("Bellatrix", "Mintaka");
  g.addEdge("Alnitak", "Alnilam");
  g.addEdge("Alnilam", "Mintaka");
  return g;
}

test("edges work both ways without duplicates", () => {
  const g = sample();
  g.addEdge("Bellatrix", "Betelgeuse");
  assert.deepEqual(g.neighbors("Betelgeuse"), ["Bellatrix", "Alnitak"]);
  assert.equal(g.vertices().length, 5);
});

test("bfs goes level by level", () => {
  assert.deepEqual(sample().bfs("Betelgeuse"), [
    "Betelgeuse", "Bellatrix", "Alnitak", "Mintaka", "Alnilam",
  ]);
});

test("dfs goes deep first", () => {
  assert.deepEqual(sample().dfs("Betelgeuse"), [
    "Betelgeuse", "Bellatrix", "Mintaka", "Alnilam", "Alnitak",
  ]);
});

test("unknown start gives an empty list", () => {
  assert.deepEqual(sample().bfs("Vega"), []);
  assert.deepEqual(sample().dfs("Vega"), []);
});