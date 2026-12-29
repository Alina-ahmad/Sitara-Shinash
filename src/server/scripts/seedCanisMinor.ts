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
  { heading: "The Lesser Dog", body: "Canis Minor is the smaller of the two dogs often pictured following Orion the hunter." },
  { heading: "Find Procyon", body: "Look for Orion first. Procyon is to the east of Betelgeuse, above and to the side of Sirius." },
  { heading: "The Winter Triangle", body: "Procyon, Sirius and Betelgeuse make a large triangle that is easy to spot on winter evenings." },
  { heading: "Two main stars", body: "The figure is one line joining bright Procyon to fainter, blue-white Gomeisa." },
];

const questions = [
  { prompt: "What is the brightest star in Canis Minor?", options: ["Gomeisa", "Procyon", "Sirius"], answer: 1 },
  { prompt: "What does the name Canis Minor mean?", options: ["Lesser Dog", "Greater Dog", "Little Bear"], answer: 0 },
  { prompt: "Procyon forms the Winter Triangle with Sirius and...", options: ["Rigel", "Polaris", "Betelgeuse"], answer: 2 },
  { prompt: "What colour does Gomeisa appear?", options: ["Red", "Blue-white", "Orange"], answer: 1 },
];

async function main() {
  const stars = read("stars.6.json").features;
  const names = read("starnames.json");
  const shape = read("constellations.lines.json").features.find((f: any) => f.id === "CMi");
  if (!shape) throw new Error("CMi not found in constellations.lines.json");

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
    const designation = `${info.desig} CMi`;
    const [ra, dec] = s.geometry.coordinates;
    await Star.updateOne(
      { hipId: Number(s.id) },
      { $set: { name: info.name || designation, designation, constellation: "canis-minor",
                ra, dec, magnitude: Number(s.properties.mag) } },
      options
    );
  }

  await Constellation.updateOne(
    { slug: "canis-minor" },
    { $set: { name: "Canis Minor", order: 3, lines, lesson,
              description: "The Lesser Dog, home of Procyon." } },
    options
  );
  await Quiz.updateOne(
    { constellation: "canis-minor" },
    { $set: { passingScore: 70, questions } },
    options
  );

  console.log(`Seeded Canis Minor: ${members.length} stars, ${lines.length} lines.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());