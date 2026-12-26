import db from "@/server/config/db";
import Star from "@/server/models/Star";
import Constellation from "@/server/models/Constellation";
import { HashTable } from "@/lib/dsa/HashTable";
import { Graph } from "@/lib/dsa/Graph";
import { BinarySearchTree } from "@/lib/dsa/BinarySearchTree";

type Options = { start?: string; min: number; max: number };

export async function exploreConstellation(slug: string, options: Options) {
  await db();
  const constellation = await Constellation.findOne({ slug }).lean();
  if (!constellation) return null;

  const stars = await Star.find({ constellation: slug })
    .select("-_id hipId name designation ra dec magnitude")
    .lean();

  // Build the three structures from the database records.
  const byId = new HashTable<(typeof stars)[number]>();
  const byBrightness = new BinarySearchTree<string>();
  const graph = new Graph();

  for (const star of stars) {
    byId.set(String(star.hipId), star);
    byBrightness.insert(star.magnitude, star.name);
    graph.addVertex(String(star.hipId));
  }
  for (const [a, b] of constellation.lines) {
    graph.addEdge(String(a), String(b));
  }

  // Start at the requested star, or else the brightest one.
  const brightest = [...stars].sort((a, b) => a.magnitude - b.magnitude)[0];
  const start = options.start ?? String(brightest?.hipId);
  const toName = (id: string) => byId.get(id)?.name ?? id;

  return {
    name: constellation.name,
    description: constellation.description,
    stars,
    lines: constellation.lines,
    bfs: graph.bfs(start).map(toName),
    dfs: graph.dfs(start).map(toName),
    brightness: byBrightness.range(options.min, options.max),
    lesson: constellation.lesson,
  };
}