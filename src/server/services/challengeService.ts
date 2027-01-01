import db from "@/server/config/db";
import User from "@/server/models/User";
import Star from "@/server/models/Star";
import Constellation from "@/server/models/Constellation";
import { Graph } from "@/lib/dsa/Graph";
import { HashTable } from "@/lib/dsa/HashTable";

// Only bright stars with a real name are asked (not labels like "π4 Ori").
const nameable = (s: { name: string; designation?: string; magnitude: number }) =>
  s.name !== s.designation && s.magnitude <= 3.5;

const clean = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

async function load(userId: string, slug: string) {
  await db();
  const [user, constellation, stars] = await Promise.all([
    User.findById(userId),
    Constellation.findOne({ slug }).lean(),
    Star.find({ constellation: slug }).lean(),
  ]);
  if (!user || !constellation || !user.unlockedConstellations.includes(slug)) return null;

  const progress = {
    quiz: user.quizResults.some((r) => r.constellation === slug && r.passed),
    trace: user.tracedConstellations.includes(slug),
    names: user.achievements.includes(slug),
  };
  return { user, constellation, stars, progress };
}

/** What the browser needs. Star names are deliberately left out. */
export async function getChallenge(userId: string, slug: string) {
  const data = await load(userId, slug);
  if (!data) return null;
  return {
    name: data.constellation.name,
    progress: data.progress,
    lines: data.constellation.lines,
    stars: data.stars.map((s) => ({
      hipId: s.hipId, ra: s.ra, dec: s.dec, magnitude: s.magnitude, ask: nameable(s),
    })),
  };
}

/** Level 2: every drawn line must exist, and none may be missing. */
export async function checkTrace(userId: string, slug: string, drawn: number[][]) {
  const data = await load(userId, slug);
  if (!data || !data.progress.quiz) return null;

  const answer = new Graph();
  for (const [a, b] of data.constellation.lines) answer.addEdge(String(a), String(b));
  const total = answer.vertices().reduce((sum, v) => sum + answer.neighbors(v).length, 0) / 2;

  const mine = new Graph(); // ignores repeated lines
  const correct = drawn.map(([a, b]) => {
    mine.addEdge(String(a), String(b));
    return answer.neighbors(String(a)).includes(String(b));
  });
  const unique = mine.vertices().reduce((sum, v) => sum + mine.neighbors(v).length, 0) / 2;
  const passed = correct.every(Boolean) && unique === total;

  let unlocked: string | null = null;
  if (passed) {
    if (!data.progress.trace) data.user.tracedConstellations.push(slug);
    const next = await Constellation.findOne({ order: { $gt: data.constellation.order } })
      .sort({ order: 1 }).lean();
    if (next && !data.user.unlockedConstellations.includes(next.slug)) {
      data.user.unlockedConstellations.push(next.slug);
      unlocked = next.slug;
    }
    await data.user.save();
  }
  return { correct, passed, missing: total - correct.filter(Boolean).length, unlocked };
}

/** Level 3: all names right earns the badge. */
export async function checkNames(userId: string, slug: string, names: Record<string, string>) {
  const data = await load(userId, slug);
  if (!data || !data.progress.trace) return null;

  const table = new HashTable<string>();
  for (const s of data.stars) table.set(String(s.hipId), s.name);

  const results: Record<string, boolean> = {};
  for (const s of data.stars.filter(nameable)) {
    const id = String(s.hipId);
    results[id] = clean(names[id] ?? "") === clean(table.get(id)!);
  }
  const values = Object.values(results);
  const passed = values.length > 0 && values.every(Boolean);
  if (passed && !data.progress.names) {
    data.user.achievements.push(slug);
    await data.user.save();
  }
  return { results, passed };
}