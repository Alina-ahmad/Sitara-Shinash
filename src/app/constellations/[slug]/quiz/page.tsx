"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import NavBar from "@/components/Navbar";
import StarrySky from "@/components/StarrySky";
import NextStep from "@/components/NextStep";

type Question = { prompt: string; options: string[] };
type Result = { score: number; passed: boolean; correct: boolean[] };

export default function QuizPage() {
  const { slug } = useParams<{ slug: string }>();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<number[]>([]); // chosen option per question
  const [current, setCurrent] = useState(0);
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

  function choose(option: number) {
    const next = [...answers]; // copy, never edit state directly
    next[current] = option;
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

  function retake() {
    setResult(null);
    setAnswers([]);
    setCurrent(0);
  }

  const question = questions[current];
  const last = current === questions.length - 1;
  const answered = questions.every((_, i) => answers[i] !== undefined);
  const name = slug.replace(/-/g, " ");
  const solid = "rounded-full bg-accent px-5 py-2 font-semibold text-accent-ink disabled:opacity-40";
  const outline = "rounded-full border border-panel/20 px-5 py-2 text-sm hover:border-accent disabled:opacity-30";

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-night text-ink">
      <StarrySky />
      <NavBar />

      <div className="relative flex min-h-0 flex-1 flex-col items-center gap-3 p-4 text-center">
        <Link href={`/constellations/${slug}`} className={`${outline} self-start capitalize`}>
          ← Back to {name}
        </Link>
        <h1 className="logo-text text-2xl font-bold capitalize">{name} Quiz (1/3)</h1>
        {error && <p className="text-danger">{error}</p>}
        {!question && !error && <p className="text-muted">Loading...</p>}

        {question && (
          <section className="min-h-0 w-full max-w-xl overflow-y-auto rounded-3xl border border-panel/15 bg-panel/5 p-6 backdrop-blur-md">
            {result ? (
              <>
                <p className="text-4xl font-bold text-accent">{result.score}%</p>
                <p className="mt-1">{result.passed ? "Passed! Now trace it." : "Not yet. Try again."}</p>
                <ul className="my-4 space-y-1 text-left text-sm">
                  {questions.map((q, i) => (
                    <li key={q.prompt} className={result.correct[i] ? "text-muted" : "text-danger"}>
                      {result.correct[i] ? "✓" : "✗"} {q.prompt}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap justify-center gap-3">
                  <button className={outline} onClick={retake}>Retake quiz</button>
                  {result.passed && <NextStep slug={slug} />}
                  <Link href="/" className={outline}>Back to my sky</Link>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs uppercase tracking-widest text-muted">
                  Question {current + 1} of {questions.length}
                </p>
                <h2 className="my-4 text-xl font-bold">{question.prompt}</h2>
                <div className="flex flex-col gap-2">
                  {question.options.map((option, j) => (
                    <button key={option} onClick={() => choose(j)} aria-pressed={answers[current] === j}
                      className={`rounded-full border px-4 py-2 transition ${
                        answers[current] === j
                          ? "border-accent bg-accent text-accent-ink"
                          : "border-panel/20 hover:border-accent"
                      }`}>
                      {option}
                    </button>
                  ))}
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <button className={outline} disabled={current === 0} onClick={() => setCurrent(current - 1)}>
                    Back
                  </button>
                  <div className="flex gap-2" aria-hidden="true">
                    {questions.map((q, i) => (
                      <span key={q.prompt}
                        className={`h-2 w-2 rounded-full ${i === current ? "bg-ink" : "bg-muted/30"}`} />
                    ))}
                  </div>
                  {last ? (
                    <button className={solid} disabled={!answered} onClick={submit}>Submit</button>
                  ) : (
                    <button className={solid} disabled={answers[current] === undefined}
                      onClick={() => setCurrent(current + 1)}>
                      Next
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}