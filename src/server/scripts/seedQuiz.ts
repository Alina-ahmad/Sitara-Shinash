import mongoose from "mongoose";
import db from "../config/db";
import Quiz from "../models/Quiz";

const questions = [
  { prompt: "Which is usually the brightest star in Orion?", options: ["Mintaka", "Rigel", "Bellatrix"], answer: 1 },
  { prompt: "Which three stars form Orion's Belt?", options: ["Alnitak, Alnilam, Mintaka", "Rigel, Saiph, Bellatrix", "Betelgeuse, Rigel, Meissa"], answer: 0 },
  { prompt: "What colour does Betelgeuse appear?", options: ["Blue", "Green", "Reddish orange"], answer: 2 },
  { prompt: "A smaller apparent magnitude means a star looks...", options: ["Brighter", "Fainter", "Farther away"], answer: 0 },
  { prompt: "Where is the Orion Nebula?", options: ["In the head", "In the sword, below the belt", "In the shield"], answer: 1 },
];

async function main() {
  await db();
  await Quiz.updateOne(
    { constellation: "orion" },
    { $set: { passingScore: 70, questions } },
    { upsert: true, runValidators: true }
  );
  console.log(`Seeded ${questions.length} questions.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());