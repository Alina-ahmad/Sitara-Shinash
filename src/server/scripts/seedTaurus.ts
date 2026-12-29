import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import db from "../config/db";
import Star from "../models/Star";
import Constellation from "../models/Constellation";
import Quiz from "../models/Quiz";
import { HashTable } from "../../lib/dsa/HashTable";

const read = (file: string) =>
  JSON.parse(readFileSync(`src/server/scripts/data/${file}`, "utf8"));

// Pleiades stars by HIP number. Alcyone comes first.
const pleiades: [number, string][] = [
  [17702, "Alcyone"], [17847, "Atlas"], [17499, "Electra"], [17573, "Maia"],
  [17608, "Merope"], [17531, "Taygeta"], [17851, "Pleione"],
];

// Lines that give the cluster its little dipper shape in the app.
const clusterLines = [
  [17499, 17573], [17573, 17531], [17573, 17702], [17702, 17608],
  [17608, 17499], [17702, 17847], [17847, 17851],
];

const lesson = [
  { heading: "The Bull", body: "Taurus means bull. Its face is a V shape of stars, found near Orion." },
  { heading: "Find Aldebaran", body: "Follow Orion's Belt upwards. It points towards Aldebaran, the orange eye of the bull." },
  { heading: "The Pleiades", body: "This small star cluster is also called the Seven Sisters. Alcyone is its brightest star." },
  { heading: "Young stars", body: "The Pleiades were born together and are young compared with our Sun." },
];

const questions = [
  { prompt: "What is the brightest star in Taurus?", options: ["Alcyone", "Aldebaran", "Elnath"], answer: 1 },
  { prompt: "What are the Pleiades also called?", options: ["Seven Sisters", "Three Kings", "Little Twins"], answer: 0 },
  { prompt: "The Pleiades are a...", options: ["Planet", "Galaxy", "Star cluster"], answer: 2 },
  { prompt: "What is the brightest star in the Pleiades?", options: ["Atlas", "Alcyone", "Merope"], answer: 1 },
];

async function main() {
  const stars = read("stars.6.json").features;
  const names = read("starnames.json");
  const shape = read("constellations.lines.json").features.find((f: any) => f.id === "Tau");
  if (!shape) throw new Error("Tau not found in constellations.lines.json");

  // Constellation lines are coordinates, so index every star by position.
  const byPosition = new HashTable<any>(16001);
  for (const s of stars) byPosition.set(s.geometry.coordinates.join(","), s);

  const used = new HashTable<boolean>();
  const members: any[] = [];
  const lines: number[][] = [];

  function addMember(star: any) {
    if (used.get(String(star.id))) return;
    used.set(String(star.id), true);
    members.push(star);
  }

  for (const segment of shape.geometry.coordinates) {
    const ids: number[] = segment.map((point: number[]) => {
      const star = byPosition.get(point.join(","));
      if (!star) throw new Error(`No star found at ${point}`);
      addMember(star);
      return Number(star.id);
    });
    for (let i = 1; i < ids.length; i++) lines.push([ids[i - 1], ids[i]]);
  }

  // Add the Pleiades, then join them to the closest star of the bull,
  // so BFS and DFS can reach them.
  const pleiadesIds = new Set(pleiades.map(([id]) => id));
  const figure = members.filter((s) => !pleiadesIds.has(Number(s.id)));

  for (const [id] of pleiades) {
    const star = stars.find((s: any) => Number(s.id) === id);
    if (!star) throw new Error(`Pleiades star HIP ${id} not found`);
    addMember(star);
  }

  const [ra0, dec0] = stars.find((s: any) => Number(s.id) === 17702).geometry.coordinates;
  const distance = (s: any) => {
    const [ra, dec] = s.geometry.coordinates;
    return Math.hypot((ra - ra0) * Math.cos((dec0 * Math.PI) / 180), dec - dec0);
  };
  const nearest = figure.reduce((a, b) => (distance(a) < distance(b) ? a : b));

  const hasLine = (a: number, b: number) =>
    lines.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  for (const [a, b] of [...clusterLines, [17702, Number(nearest.id)]]) {
    if (!hasLine(a, b)) lines.push([a, b]);
  }

  await db();
  const options = { upsert: true, runValidators: true };

  for (const s of members) {
    const info = names[String(s.id)];
    const designation = info?.desig ? `${info.desig} Tau` : `HIP ${s.id}`;
    const pleiadesName = pleiades.find(([id]) => id === Number(s.id))?.[1];
    const [ra, dec] = s.geometry.coordinates;
    await Star.updateOne(
      { hipId: Number(s.id) },
      { $set: { name: info?.name || pleiadesName || designation, designation,
                constellation: "taurus", ra, dec, magnitude: Number(s.properties.mag) } },
      options
    );
  }

  await Constellation.updateOne(
    { slug: "taurus" },
    { $set: { name: "Taurus", order: 7, lines, lesson,
              description: "The Bull, home of Aldebaran and the Pleiades." } },
    options
  );
  await Quiz.updateOne(
    { constellation: "taurus" },
    { $set: { passingScore: 70, questions } },
    options
  );

  console.log(`Seeded Taurus: ${members.length} stars, ${lines.length} lines.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());