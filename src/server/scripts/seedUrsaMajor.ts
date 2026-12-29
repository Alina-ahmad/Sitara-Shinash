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
  { heading: "The Great Bear", body: "Ursa Major means the greater bear. It is one of the largest constellations in the sky." },
  { heading: "The Big Dipper", body: "Seven of its bright stars make a shape like a ladle. This is only part of the whole bear." },
  { heading: "Find the North Star", body: "Follow a line from Merak through Dubhe and keep going. It leads to Polaris." },
  { heading: "A famous pair", body: "Mizar, in the handle, has a fainter neighbour called Alcor that sharp eyes can see." },
];

const questions = [
  { prompt: "What does the name Ursa Major mean?", options: ["Lesser Bear", "Greater Bear", "Greater Dog"], answer: 1 },
  { prompt: "Which famous shape is part of Ursa Major?", options: ["Big Dipper", "Northern Cross", "Orion's Belt"], answer: 0 },
  { prompt: "Which two stars point towards Polaris?", options: ["Mizar and Alcor", "Alioth and Alkaid", "Merak and Dubhe"], answer: 2 },
  { prompt: "Which star is Mizar's neighbour?", options: ["Vega", "Alcor", "Sirius"], answer: 1 },
];

async function main() {
  const stars = read("stars.6.json").features;
  const names = read("starnames.json");
  const shape = read("constellations.lines.json").features.find((f: any) => f.id === "UMa");
  if (!shape) throw new Error("UMa not found in constellations.lines.json");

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
    const designation = info?.desig ? `${info.desig} UMa` : `HIP ${s.id}`;
    const [ra, dec] = s.geometry.coordinates;
    await Star.updateOne(
      { hipId: Number(s.id) },
      { $set: { name: info?.name || designation, designation, constellation: "ursa-major",
                ra, dec, magnitude: Number(s.properties.mag) } },
      options
    );
  }

  await Constellation.updateOne(
    { slug: "ursa-major" },
    { $set: { name: "Ursa Major", order: 5, lines, lesson,
              description: "The Great Bear, home of the Big Dipper." } },
    options
  );
  await Quiz.updateOne(
    { constellation: "ursa-major" },
    { $set: { passingScore: 70, questions } },
    options
  );

  console.log(`Seeded Ursa Major: ${members.length} stars, ${lines.length} lines.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());