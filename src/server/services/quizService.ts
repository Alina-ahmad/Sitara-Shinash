
import db from "@/server/config/db";
import Quiz from "@/server/models/Quiz";
import User from "@/server/models/User";
import Constellation from "@/server/models/Constellation";

/** The browser receives questions without correct answers. */
export async function getQuiz(slug: string) {
  await db();

  return Quiz.findOne({ constellation: slug })
    .select("-_id -__v -questions.answer")
    .lean();
}

export async function submitQuiz(
  userId: string,
  slug: string,
  answers: number[]
) {
  await db();

  const [quiz, user, current] = await Promise.all([
    Quiz.findOne({ constellation: slug }).lean(),
    User.findById(userId),
    Constellation.findOne({ slug }).lean(),
  ]);

  // Check whether all required records exist.
  if (!quiz || !user || !current) return null;

  // Prevent access to locked constellations.
  if (!user.unlockedConstellations.includes(slug)) return null;

  // Validate the submitted answers.
  if (
    !Array.isArray(answers) ||
    quiz.questions.length === 0 ||
    answers.length !== quiz.questions.length
  ) {
    return null;
  }

  for (let i = 0; i < answers.length; i++) {
    if (
      !Number.isInteger(answers[i]) ||
      answers[i] < 0 ||
      answers[i] >= quiz.questions[i].options.length
    ) {
      return null;
    }
  }

  // Grade the quiz on the server.
  const correct = quiz.questions.map(
    (question, index) => question.answer === answers[index]
  );

  const score = Math.round(
    (correct.filter(Boolean).length / correct.length) * 100
  );

  const passed = score >= quiz.passingScore;

  // Find or create the user's quiz result.
  let result = user.quizResults.find(
    (r) => r.constellation === slug
  );

  if (!result) {
    user.quizResults.push({
      constellation: slug,
      bestScore: 0,
      attempts: 0,
      passed: false,
    });

    result = user.quizResults[user.quizResults.length - 1];
  }

  // Update quiz progress.
  result.attempts += 1;
  result.bestScore = Math.max(result.bestScore, score);
  result.passed = result.passed || passed;

  // Unlock the next constellation after passing.
  let unlocked: string | null = null;

  if (passed) {
    const next = await Constellation.findOne({
      order: { $gt: current.order },
    })
      .sort({ order: 1 })
      .lean();

    if (
      next &&
      !user.unlockedConstellations.includes(next.slug)
    ) {
      user.unlockedConstellations.push(next.slug);
      unlocked = next.slug;
    }
  }

  await user.save();

  return {
    score,
    passed,
    correct,
    unlocked,
  };
}
