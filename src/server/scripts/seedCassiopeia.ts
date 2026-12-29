import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import db from "../config/db";
import Star from "../models/Star";
import Constellation from "../models/Constellation";
import Quiz from "../models/Quiz";
import { HashTable } from "../../lib/dsa/HashTable";

const read = (file: string) =>
  JSON.parse(readFileSync(`src/server/scripts/data/${file}`, "utf8"));

const lesson = [
  { heading: "The Queen", body: "Cassiopeia was a queen in Greek mythology, known for boasting about her beauty." },
  { heading: "Find the W", body: "Five bright stars make a W shape. Depending on the time, it can look like an M." },
  { heading: "Opposite the Big Dipper", body: "Cassiopeia is on the other side of Polaris from the Big Dipper." },
  { heading: "On the Milky Way", body: "Cassiopeia lies along the Milky Way, so there are many stars around it in a dark sky." },
];

const questions = [
  { prompt: "Which letter shape does Cassiopeia make?", options: ["W", "Z", "K"], answer: 0 },
  { prompt: "Who was Cassiopeia in Greek mythology?", options: ["A hunter", "A queen", "A sailor"], answer: 1 },
  { prompt: "Which star lies between Cassiopeia and the Big Dipper?", options: ["Sirius", "Vega", "Polaris"], answer: 2 },
  { prompt: "How many bright stars make the main shape?", options: ["Three", "Five", "Nine"], answer: 1 },
];

async function main() {
  const stars = read("stars.6.json").features;
  const names = read("starnames.json");
  const shape = read("constellations.lines.json").features.find((f: any) => f.id === "Cas");
  if (!shape) throw new Error("Cas not found in constellations.lines.json");

  // Constellation lines are coordinates, so index every star by position.
  const byPosition = new HashTable<any>(16001);
  for (const s of stars) byPosition.set(s.geometry.coordinates.join(","), s);

  const used = new HashTable<boolean>();
  const members: any[] = [];
  const lines: number[][] = [];

  for (const segment of shape.geometry.coordinates) {
    const ids: number[] = segment.map((point: number[]) => {
      const star = byPosition.get(point.join(","));
      if (!star) throw new Error(`No star found at ${point}`);
      if (!used.get(String(star.id))) {
        used.set(String(star.id), true);
        members.push(star);
      }
      return Number(star.id);
    });
    for (let i = 1; i < ids.length; i++) lines.push([ids[i - 1], ids[i]]);
  }

  await db();
  const options = { upsert: true, runValidators: true };

  for (const s of members) {
    const info = names[String(s.id)];
    const designation = info?.desig ? `${info.desig} Cas` : `HIP ${s.id}`;
    const [ra, dec] = s.geometry.coordinates;
    await Star.updateOne(
      { hipId: Number(s.id) },
      { $set: { name: info?.name || designation, designation, constellation: "cassiopeia",
                ra, dec, magnitude: Number(s.properties.mag) } },
      options
    );
  }

  await Constellation.updateOne(
    { slug: "cassiopeia" },
    { $set: { name: "Cassiopeia", order: 8, lines, lesson,
              description: "The Queen, known for her W shape." } },
    options
  );
  await Quiz.updateOne(
    { constellation: "cassiopeia" },
    { $set: { passingScore: 70, questions } },
    options
  );

  console.log(`Seeded Cassiopeia: ${members.length} stars, ${lines.length} lines.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());