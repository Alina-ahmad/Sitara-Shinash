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
  { heading: "The Twins", body: "Gemini means twins. In Greek mythology they are the brothers Castor and Pollux." },
  { heading: "Find the Twins", body: "Draw a line from Rigel through Betelgeuse in Orion and keep going towards Gemini." },
  { heading: "Two bright heads", body: "Pollux is brighter and looks orange. Castor looks white and is really a group of six stars." },
  { heading: "The Geminids", body: "A rich meteor shower, the Geminids, appears to come from Gemini every December." },
];

const questions = [
  { prompt: "What does the name Gemini mean?", options: ["Lions", "Twins", "Fishes"], answer: 1 },
  { prompt: "What is the brightest star in Gemini?", options: ["Pollux", "Castor", "Alhena"], answer: 0 },
  { prompt: "In which month do the Geminids appear?", options: ["April", "August", "December"], answer: 2 },
  { prompt: "Castor is really a group of how many stars?", options: ["Two", "Six", "Ten"], answer: 1 },
];

async function main() {
  const stars = read("stars.6.json").features;
  const names = read("starnames.json");
  const shape = read("constellations.lines.json").features.find((f: any) => f.id === "Gem");
  if (!shape) throw new Error("Gem not found in constellations.lines.json");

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
    const designation = info?.desig ? `${info.desig} Gem` : `HIP ${s.id}`;
    const [ra, dec] = s.geometry.coordinates;
    await Star.updateOne(
      { hipId: Number(s.id) },
      { $set: { name: info?.name || designation, designation, constellation: "gemini",
                ra, dec, magnitude: Number(s.properties.mag) } },
      options
    );
  }

  await Constellation.updateOne(
    { slug: "gemini" },
    { $set: { name: "Gemini", order: 10, lines, lesson,
              description: "The Twins, home of Castor and Pollux." } },
    options
  );
  await Quiz.updateOne(
    { constellation: "gemini" },
    { $set: { passingScore: 70, questions } },
    options
  );

  console.log(`Seeded Gemini: ${members.length} stars, ${lines.length} lines.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());