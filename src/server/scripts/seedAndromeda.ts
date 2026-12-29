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
  { heading: "The Princess", body: "Andromeda was a princess in Greek mythology, the daughter of Queen Cassiopeia." },
  { heading: "Find Alpheratz", body: "Alpheratz is a corner of the Great Square of Pegasus. Andromeda's chain of stars starts there." },
  { heading: "A colourful double", body: "Through a small telescope, Almach splits into a golden star and a blue one." },
  { heading: "The Andromeda Galaxy", body: "This galaxy is about 2.5 million light years away. In a dark sky it looks like a faint smudge." },
];

const questions = [
  { prompt: "Who was Andromeda's mother in the myth?", options: ["Cassiopeia", "Athena", "Hera"], answer: 0 },
  { prompt: "Which star is shared with the Great Square of Pegasus?", options: ["Vega", "Alpheratz", "Polaris"], answer: 1 },
  { prompt: "The Andromeda Galaxy is about how far away?", options: ["250 light years", "25,000 light years", "2.5 million light years"], answer: 2 },
  { prompt: "Which star splits into golden and blue through a telescope?", options: ["Almach", "Mirach", "Caph"], answer: 0 },
];

async function main() {
  const stars = read("stars.6.json").features;
  const names = read("starnames.json");
  const shape = read("constellations.lines.json").features.find((f: any) => f.id === "And");
  if (!shape) throw new Error("And not found in constellations.lines.json");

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
    const designation = info?.desig ? `${info.desig} And` : `HIP ${s.id}`;
    const [ra, dec] = s.geometry.coordinates;
    await Star.updateOne(
      { hipId: Number(s.id) },
      { $set: { name: info?.name || designation, designation, constellation: "andromeda",
                ra, dec, magnitude: Number(s.properties.mag) } },
      options
    );
  }

  await Constellation.updateOne(
    { slug: "andromeda" },
    { $set: { name: "Andromeda", order: 9, lines, lesson,
              description: "The Princess, home of the Andromeda Galaxy." } },
    options
  );
  await Quiz.updateOne(
    { constellation: "andromeda" },
    { $set: { passingScore: 70, questions } },
    options
  );

  console.log(`Seeded Andromeda: ${members.length} stars, ${lines.length} lines.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());