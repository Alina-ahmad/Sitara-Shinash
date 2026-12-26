import mongoose from "mongoose";
import db from "../config/db";
import Event from "../models/Event";

// Times are Pakistan time (+05:00): a suggested viewing time, not the exact peak.
const meteor = (name: string, time: string, visibility: string) => ({
  name, type: "meteor shower" as const, date: new Date(`${time}+05:00`), visibility,
});

const events = [
  meteor("Quadrantids 2027", "2027-01-04T05:00", "Look before dawn. Thin Moon, so a good year."),
  meteor("Lyrids 2027", "2027-04-23T03:00", "Bright Moon will hide fainter meteors."),
  meteor("Eta Aquariids 2027", "2027-05-06T04:00", "Before dawn, low in the east. Dark, moonless sky."),
  meteor("Perseids 2027", "2027-08-13T03:00", "Best after the Moon sets, before dawn."),
  meteor("Orionids 2027", "2027-10-22T03:00", "Near Orion, but moonlight interferes."),
  meteor("Geminids 2027", "2027-12-15T01:00", "Very bright Moon this year."),
  {
    name: "Partial Solar Eclipse 2027",
    type: "solar eclipse" as const,
    date: new Date("2027-08-02T15:45+05:00"),
    visibility: "Only a small part of the Sun is covered inland. Never look without eclipse glasses.",
  },
];

async function main() {
  await db();
  for (const e of events) {
    await Event.updateOne({ name: e.name }, { $set: e }, { upsert: true, runValidators: true });
  }
  console.log(`Seeded ${events.length} events.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());