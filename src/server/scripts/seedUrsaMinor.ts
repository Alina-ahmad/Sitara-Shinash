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
  { heading: "The Little Bear", body: "Ursa Minor means the lesser bear. It sits close to the north pole of the sky." },
  { heading: "The Little Dipper", body: "Its seven main stars make a small ladle. Some are faint, so look from a dark place." },
  { heading: "Polaris, the North Star", body: "Polaris is at the end of the handle. It stays almost still and shows which way is north." },
  { heading: "The Guardians", body: "Kochab and Pherkad, at the far end of the bowl, are called the Guardians of the Pole." },
];

const questions = [
  { prompt: "What is the brightest star in Ursa Minor?", options: ["Polaris", "Pherkad", "Dubhe"], answer: 0 },
  { prompt: "Which direction does Polaris show?", options: ["South", "East", "North"], answer: 2 },
  { prompt: "Which shape is part of Ursa Minor?", options: ["Big Dipper", "Little Dipper", "Northern Cross"], answer: 1 },
  { prompt: "Which stars are the Guardians of the Pole?", options: ["Kochab and Pherkad", "Merak and Dubhe", "Mizar and Alcor"], answer: 0 },
];

async function main() {
  const stars = read("stars.6.json").features;
  const names = read("starnames.json");
  const shape = read("constellations.lines.json").features.find((f: any) => f.id === "UMi");
  if (!shape) throw new Error("UMi not found in constellations.lines.json");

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
    const designation = info?.desig ? `${info.desig} UMi` : `HIP ${s.id}`;
    const [ra, dec] = s.geometry.coordinates;
    await Star.updateOne(
      { hipId: Number(s.id) },
      { $set: { name: info?.name || designation, designation, constellation: "ursa-minor",
                ra, dec, magnitude: Number(s.properties.mag) } },
      options
    );
  }

  await Constellation.updateOne(
    { slug: "ursa-minor" },
    { $set: { name: "Ursa Minor", order: 6, lines, lesson,
              description: "The Little Bear, home of the North Star." } },
    options
  );
  await Quiz.updateOne(
    { constellation: "ursa-minor" },
    { $set: { passingScore: 70, questions } },
    options
  );

  console.log(`Seeded Ursa Minor: ${members.length} stars, ${lines.length} lines.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());