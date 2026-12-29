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
  { heading: "The Swan", body: "Cygnus means swan. It is pictured flying along the Milky Way." },
  { heading: "The Northern Cross", body: "Its brightest stars make a large cross, with Deneb at the top and Albireo at the bottom." },
  { heading: "The Summer Triangle", body: "Deneb, Vega and Altair make a big triangle, easy to spot on summer and autumn evenings." },
  { heading: "A colourful pair", body: "Through a small telescope, Albireo splits into two stars: one golden and one blue." },
];

const questions = [
  { prompt: "What is the brightest star in Cygnus?", options: ["Albireo", "Sadr", "Deneb"], answer: 2 },
  { prompt: "What does the name Cygnus mean?", options: ["Swan", "Eagle", "Dove"], answer: 0 },
  { prompt: "Which shape is Cygnus also known for?", options: ["Southern Cross", "Northern Cross", "Great Square"], answer: 1 },
  { prompt: "Which two stars join Deneb in the Summer Triangle?", options: ["Sirius and Procyon", "Vega and Altair", "Rigel and Betelgeuse"], answer: 1 },
];

async function main() {
  const stars = read("stars.6.json").features;
  const names = read("starnames.json");
  const shape = read("constellations.lines.json").features.find((f: any) => f.id === "Cyg");
  if (!shape) throw new Error("Cyg not found in constellations.lines.json");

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
    const designation = info?.desig ? `${info.desig} Cyg` : `HIP ${s.id}`;
    const [ra, dec] = s.geometry.coordinates;
    await Star.updateOne(
      { hipId: Number(s.id) },
      { $set: { name: info?.name || designation, designation, constellation: "cygnus",
                ra, dec, magnitude: Number(s.properties.mag) } },
      options
    );
  }

  await Constellation.updateOne(
    { slug: "cygnus" },
    { $set: { name: "Cygnus", order: 4, lines, lesson,
              description: "The Swan, also called the Northern Cross." } },
    options
  );
  await Quiz.updateOne(
    { constellation: "cygnus" },
    { $set: { passingScore: 70, questions } },
    options
  );

  console.log(`Seeded Cygnus: ${members.length} stars, ${lines.length} lines.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());