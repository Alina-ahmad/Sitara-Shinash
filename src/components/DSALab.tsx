"use client";

import { useMemo, useState } from "react";
import type { Star } from "./Constellation3D";
import { HashTable } from "@/lib/dsa/HashTable";
import { Graph } from "@/lib/dsa/Graph";
import { BinarySearchTree } from "@/lib/dsa/BinarySearchTree";
import { MinHeap } from "@/lib/dsa/MinHeap";

interface Props {
  stars: Star[];
  lines: [number, number][];
  selectedHipId: number | null;
  onSelect: (hipId: number) => void;
}

const TABS = ["Graph", "BFS", "DFS", "BST", "Dijkstra", "Hash Table", "Min Heap"] as const;

// Angle between two stars on the sky, in degrees.
function angle(a: Star, b: Star) {
  const r = Math.PI / 180;
  const cos =
    Math.sin(a.dec * r) * Math.sin(b.dec * r) +
    Math.cos(a.dec * r) * Math.cos(b.dec * r) * Math.cos((a.ra - b.ra) * r);
  return Math.acos(Math.max(-1, Math.min(1, cos))) / r;
}

const box = "rounded-xl border border-slate-800 bg-slate-950 p-4";
const input = "rounded-lg border border-slate-700 bg-slate-950 px-3 py-2";
const chip = "rounded-lg bg-slate-800 px-3 py-1 text-sm hover:bg-slate-700";

export default function DSALab({ stars, lines, selectedHipId, onSelect }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Graph");
  const [start, setStart] = useState(String(selectedHipId ?? stars[0]?.hipId));
  const [target, setTarget] = useState(String(stars[1]?.hipId));
  const [step, setStep] = useState(0);
  const [magnitude, setMagnitude] = useState("1");
  const [query, setQuery] = useState(String(stars[0]?.hipId));
  const [count, setCount] = useState(5);

  // Build your four structures once per constellation.
  const { table, graph, tree, heap } = useMemo(() => {
    const table = new HashTable<Star>();
    const graph = new Graph();
    const tree = new BinarySearchTree<Star>();
    for (const s of stars) {
      table.set(String(s.hipId), s);
      graph.addVertex(String(s.hipId));
      tree.insert(s.magnitude, s);
    }
    for (const [a, b] of lines) graph.addEdge(String(a), String(b));
    const heap = new MinHeap<Star>((s) => s.magnitude, stars);
    return { table, graph, tree, heap };
  }, [stars, lines]);

  const name = (id: string) => table.get(id)?.name ?? id;

  const starButton = (id: string, label = name(id)) => (
    <button key={id} className={chip} onClick={() => onSelect(Number(id))}>{label}</button>
  );

  const picker = (label: string, value: string, change: (v: string) => void) => (
    <label className="flex items-center gap-2 text-sm">
      {label}
      <select className={input} value={value}
        onChange={(e) => { change(e.target.value); setStep(0); }}>
        {stars.map((s) => <option key={s.hipId} value={s.hipId}>{s.name}</option>)}
      </select>
    </label>
  );

  // BFS / DFS: record every visit.
  const trace: { current: string; waiting: string[] }[] = [];
  if (tab === "BFS" || tab === "DFS") {
    const record = (current: string, waiting: string[]) => trace.push({ current, waiting });
    if (tab === "BFS") graph.bfs(start, record);
    else graph.dfs(start, record);
  }
  const now = trace[step];

  const route = graph.shortestPath(start, target, (a, b) => angle(table.get(a)!, table.get(b)!));
  const found = tree.search(Number(magnitude));
  const lookup = table.getWithStats(query.trim());

  return (
    <section className="rounded-2xl border border-amber-400/20 bg-slate-900 p-5">
      <h2 className="text-2xl font-bold text-white">DSA Exploration Lab</h2>
      <div className="my-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => { setTab(t); setStep(0); }}
            className={t === tab ? "rounded-lg bg-amber-400 px-3 py-1 font-semibold text-slate-950" : chip}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Graph" && (
        <div className={`${box} max-h-96 space-y-2 overflow-y-auto`}>
          <p>{stars.length} vertices, {lines.length} lines, adjacency list</p>
          {graph.vertices().map((id) => (
            <div key={id} className="flex flex-wrap items-center gap-2">
              {starButton(id)} → {graph.neighbors(id).map((n) => starButton(n))}
            </div>
          ))}
        </div>
      )}

      {(tab === "BFS" || tab === "DFS") && (
        <div className={`${box} space-y-3`}>
          {picker("Start", start, setStart)}
          <p>Visiting: <b className="text-amber-300">{now ? name(now.current) : "-"}</b></p>
          <p>{tab === "BFS" ? "Queue" : "Recursion stack"}: {now?.waiting.map(name).join(" → ") || "Empty"}</p>
          <div className="flex flex-wrap gap-2">
            {trace.slice(0, step + 1).map((t) => starButton(t.current))}
          </div>
          <div className="flex items-center gap-2">
            <button className={chip} disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
            <button className={chip} disabled={step >= trace.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
            <span>Step {step + 1} of {trace.length}. Time: O(V + E)</span>
          </div>
        </div>
      )}

      {tab === "BST" && (
        <div className={`${box} space-y-3`}>
          <label>Exact magnitude{" "}
            <input type="number" step="any" className={input} value={magnitude}
              onChange={(e) => setMagnitude(e.target.value)} />
          </label>
          <p>Path: {tree.searchPath(Number(magnitude)).join(" → ")}</p>
          <div className="flex flex-wrap gap-2">
            {found.length ? found.map((s) => starButton(String(s.hipId))) : "No exact match."}
          </div>
          <p>In order (brightest first):</p>
          <div className="flex flex-wrap gap-2">
            {tree.inOrder().map((s) => starButton(String(s.hipId), `${s.name} ${s.magnitude}`))}
          </div>
        </div>
      )}

      {tab === "Dijkstra" && (
        <div className={`${box} space-y-3`}>
          {picker("From", start, setStart)}
          {picker("To", target, setTarget)}
          <div className="flex flex-wrap gap-2">{route.path.map((id) => starButton(id))}</div>
          <p>
            Distance: {route.distance.toFixed(2)}°. Stars processed: {route.processed}.
            Time: O((V + E) log V)
          </p>
        </div>
      )}

      {tab === "Hash Table" && (
        <div className={`${box} space-y-3`}>
          <label>HIP ID{" "}
            <input className={input} value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <p>
            Bucket {lookup.bucket}, comparisons {lookup.comparisons}:{" "}
            {lookup.value?.name ?? "not found"}
          </p>
          <div className="max-h-64 overflow-y-auto text-sm">
            {table.bucketKeys().map((keys, i) =>
              keys.length ? <p key={i}>Bucket {i}: {keys.map(name).join(" → ")}</p> : null
            )}
          </div>
        </div>
      )}

      {tab === "Min Heap" && (
        <div className={`${box} space-y-3`}>
          <label className="block">Brightest {count} stars
            <input type="range" min="1" max={stars.length} value={count} className="w-full accent-amber-400"
              onChange={(e) => setCount(Number(e.target.value))} />
          </label>
          <div className="flex flex-wrap gap-2">
            {heap.smallest(count).map((s) => starButton(String(s.hipId), `${s.name} ${s.magnitude}`))}
          </div>
        </div>
      )}
    </section>
  );
}