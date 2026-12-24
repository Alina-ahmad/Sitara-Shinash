import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import db from "../config/db";
import Star from "../models/Star";
import Constellation from "../models/Constellation";
import { HashTable } from "../../lib/dsa/HashTable";

const read = (file: string) =>
  JSON.parse(readFileSync(`src/server/scripts/data/${file}`, "utf8"));

async function main() {
  const stars = read("stars.6.json").features;
  const names = read("starnames.json");
  const orion = read("constellations.lines.json").features.find(
    (f: any) => f.id === "Ori"
  );

  // Constellation lines are coordinates, so index every star by position.
  const byPosition = new HashTable<any>(16001);
  for (const s of stars) byPosition.set(s.geometry.coordinates.join(","), s);

  const used = new HashTable<boolean>();
  const members: any[] = [];
  const lines: number[][] = [];

  for (const segment of orion.geometry.coordinates) {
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

  for (const s of members) {
    const info = names[String(s.id)];
    const designation = `${info.desig} Ori`;
    const [ra, dec] = s.geometry.coordinates;
    await Star.updateOne(
      { hipId: Number(s.id) },
      {
        $set: {
          name: info.name || designation,
          designation,
          constellation: "orion",
          ra,
          dec,
          magnitude: Number(s.properties.mag),
        },
      },
      { upsert: true, runValidators: true }
    );
  }

  await Constellation.updateOne(
    { slug: "orion" },
    {
      $set: { name: "Orion", order: 1, lines },
      // Only set on first run, so your later edits are kept.
      $setOnInsert: {
        description: "Orion, the Hunter, is known for the three stars of its belt.",
        lesson: [],
      },
    },
    { upsert: true, runValidators: true }
  );

  console.log(`Seeded ${members.length} stars and ${lines.length} lines.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());