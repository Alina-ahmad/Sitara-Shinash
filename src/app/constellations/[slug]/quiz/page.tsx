"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Question = { prompt: string; options: string[] };
type Result = { score: number; passed: boolean; correct: boolean[]; unlocked: string | null };

export default function QuizPage() {
  const { slug } = useParams<{ slug: string }>();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<number[]>([]); // chosen option per question
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/quizzes/${slug}`)
      .then(async (res) => {
        const json = await res.json();
        if (res.ok) setQuestions(json.questions);
        else setError(json.error);
      })
      .catch(() => setError("Unable to load the quiz."));
  }, [slug]);

  function choose(question: number, option: number) {
    const next = [...answers]; // copy, never edit state directly
    next[question] = option;
    setAnswers(next);
  }

  async function submit() {
    setError("");
    try {
      const res = await fetch(`/api/quizzes/${slug}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const json = await res.json();
      if (res.ok) setResult(json);
      else setError(json.error);
    } catch {
      setError("Unable to submit the quiz.");
    }
  }

  const answered = answers.filter((a) => a !== undefined).length;
  const button = "rounded-lg bg-amber-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50";

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-slate-100 md:p-8">
      <div className="mx-auto max-w-2xl">
        <Link href={`/constellations/${slug}`} className="underline">← Back to the sky</Link>
        <h1 className="my-4 text-3xl font-bold capitalize text-amber-300">{slug} Quiz</h1>
        {error && <p className="mb-4 text-red-400">{error}</p>}

        {questions.map((q, i) => (
          <fieldset key={q.prompt} disabled={result !== null}
            className="mb-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
            <legend className="font-semibold">{i + 1}. {q.prompt}</legend>
            {q.options.map((option, j) => (
              <label key={option} className="mt-2 flex gap-2">
                <input type="radio" name={`q${i}`} checked={answers[i] === j}
                  onChange={() => choose(i, j)} />
                {option}
              </label>
            ))}
            {result && (
              <p className={result.correct[i] ? "mt-2 text-green-400" : "mt-2 text-red-400"}>
                {result.correct[i] ? "✓ Correct" : "✗ Incorrect"}
              </p>
            )}
          </fieldset>
        ))}

        {result ? (
          <div className="rounded-xl bg-slate-900 p-4">
            <p className="text-2xl font-bold">
              {result.score}% · {result.passed ? "Passed 🎉" : "Try again"}
            </p>
            {result.unlocked && (
              <p className="mt-2">
                Unlocked:{" "}
                <Link href={`/constellations/${result.unlocked}`} className="capitalize underline">
                  {result.unlocked}
                </Link>
              </p>
            )}
            <button className={`${button} mt-3`}
              onClick={() => { setResult(null); setAnswers([]); }}>
              Retake quiz
            </button>
          </div>
        ) : (
          questions.length > 0 && (
            <button className={button} disabled={answered < questions.length} onClick={submit}>
              Submit ({answered}/{questions.length})
            </button>
          )
        )}
      </div>
    </main>
  );
}