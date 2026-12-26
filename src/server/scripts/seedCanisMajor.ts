import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import db from "../config/db";
import Star from "../models/Star";
import Constellation from "../models/Constellation";
import Quiz from "../models/Quiz";
import { HashTable } from "../../lib/dsa/HashTable";

const read = (file: string) =>
  JSON.parse(readFileSync(`src/server/scripts/data/${file}`, "utf8"));

const orionLesson = [
  { heading: "The Hunter", body: "Orion is named after a hunter in Greek mythology. It is easiest to spot in winter evenings from Pakistan." },
  { heading: "Find the Belt", body: "Look for three stars in a short straight row: Alnitak, Alnilam and Mintaka." },
  { heading: "Two bright corners", body: "Betelgeuse looks reddish orange. Rigel, on the opposite side, looks blue-white." },
  { heading: "Brightness", body: "Astronomers use apparent magnitude. A smaller number means a brighter star. The Orion Nebula sits in the sword, below the belt." },
];

const canisLesson = [
  { heading: "The Greater Dog", body: "Canis Major is often pictured as one of the dogs following Orion the hunter." },
  { heading: "Find Sirius", body: "Follow the line of Orion's Belt downwards and to the left. It leads to Sirius." },
  { heading: "The brightest night star", body: "Sirius is the brightest star in the night sky. Its magnitude is negative, and it is about 8.6 light years away." },
  { heading: "A hidden companion", body: "Sirius has a faint partner called Sirius B, a white dwarf: the small, dense core left by a dead star." },
];

const questions = [
  { prompt: "What is the brightest star in Canis Major?", options: ["Adhara", "Sirius", "Wezen"], answer: 1 },
  { prompt: "What does the name Canis Major mean?", options: ["Greater Dog", "Great Bear", "Little Lion"], answer: 0 },
  { prompt: "Which pattern points towards Sirius?", options: ["Orion's Sword", "Orion's Shield", "Orion's Belt"], answer: 2 },
  { prompt: "Sirius B is a...", options: ["Planet", "White dwarf", "Comet"], answer: 1 },
];

async function main() {
  const stars = read("stars.6.json").features;
  const names = read("starnames.json");
  const shape = read("constellations.lines.json").features.find((f: any) => f.id === "CMa");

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
    const designation = `${info.desig} CMa`;
    const [ra, dec] = s.geometry.coordinates;
    await Star.updateOne(
      { hipId: Number(s.id) },
      { $set: { name: info.name || designation, designation, constellation: "canis-major",
                ra, dec, magnitude: Number(s.properties.mag) } },
      options
    );
  }

  await Constellation.updateOne(
    { slug: "canis-major" },
    { $set: { name: "Canis Major", order: 2, lines, lesson: canisLesson,
              description: "The Greater Dog, home of Sirius." } },
    options
  );
  await Constellation.updateOne({ slug: "orion" }, { $set: { lesson: orionLesson } });
  await Quiz.updateOne(
    { constellation: "canis-major" },
    { $set: { passingScore: 70, questions } },
    options
  );

  console.log(`Seeded Canis Major: ${members.length} stars, ${lines.length} lines.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());