"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import NavBar from "@/components/Navbar";
import StarrySky from "@/components/StarrySky";
import NextStep from "@/components/NextStep";
import { useChallenge, project, submit } from "@/lib/challenge";

const help = [
  "Observe the shape carefully. You cannot come back to this view.",
  "Tap two stars to join them. Follow the faint lines.",
  "Now from memory. Tap two stars to join them; tap the pair again to erase.",
];
const key = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;

export default function TracePage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, error } = useChallenge(slug);
  const [stage, setStage] = useState(0);
  const [drawn, setDrawn] = useState<[number, number][]>([]);
  const [first, setFirst] = useState<number | null>(null);
  const [result, setResult] = useState<{ correct: boolean[]; passed: boolean; missing: number } | null>(null);
  const [message, setMessage] = useState("");

  if (!data) return <main className="min-h-screen bg-night p-6 text-ink">{error || "Loading..."}</main>;

  const stars = project(data.stars);
  const at = (id: number) => stars.find((s) => s.hipId === id)!;
  const answer = new Set(data.lines.map(([a, b]) => key(a, b)));

  function tap(id: number) {
    if (stage === 0 || result?.passed) return;
    if (first === null || first === id) return setFirst(first === id ? null : id);
    const k = key(first, id);
    setFirst(null);
    setResult(null);
    setMessage("");
    if (stage === 1) {
      if (!answer.has(k)) return setMessage("Those two are not joined. Try again.");
      if (drawn.some(([a, b]) => key(a, b) === k)) return;
    }
    setDrawn((old) => old.some(([a, b]) => key(a, b) === k)
      ? old.filter(([a, b]) => key(a, b) !== k)
      : [...old, [first, id]]);
  }

  async function check() {
    const reply = await submit(slug, { lines: drawn });
    if (reply) setResult(reply);
    else setMessage("Could not check. Try again.");
  }

  const button = "rounded-full bg-accent px-5 py-2 font-semibold text-accent-ink disabled:opacity-40";

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-night text-ink">
      <StarrySky />
      <NavBar />
      <div className="relative flex min-h-0 flex-1 flex-col items-center gap-2 p-3 text-center">
        <Link href={`/constellations/${slug}`}
          className="self-start rounded-full border border-panel/20 px-4 py-1 text-sm hover:border-accent">
          ← Back to {data.name}
        </Link>
        <h1 className="logo-text text-2xl font-bold">Trace {data.name} (2/3)</h1>
        <p className="text-muted">{help[stage]}</p>

        <svg viewBox="-8 -8 216 216" className="min-h-0 w-full max-w-2xl flex-1">
          {stage < 2 && data.lines.map(([a, b]) => (
            <line key={key(a, b)} x1={at(a).x} y1={at(a).y} x2={at(b).x} y2={at(b).y}
              stroke="var(--color-star)" strokeOpacity={stage === 0 ? 0.6 : 0.12} />
          ))}
          {drawn.map(([a, b], i) => (
            <line key={key(a, b)} x1={at(a).x} y1={at(a).y} x2={at(b).x} y2={at(b).y} strokeWidth="1.5"
              stroke={!result ? "var(--color-star)" : result.correct[i] ? "#4ade80" : "var(--color-danger)"} />
          ))}
          {stars.map((s) => (
            <g key={s.hipId} onClick={() => tap(s.hipId)} className="cursor-pointer">
              <circle cx={s.x} cy={s.y} r="7" fill="transparent" />
              <circle cx={s.x} cy={s.y} r={Math.max(1.5, 4.5 - s.magnitude * 0.7)}
                fill={first === s.hipId ? "var(--color-accent)" : "var(--color-star)"} />
              {first === s.hipId && <circle cx={s.x} cy={s.y} r="6" fill="none" stroke="var(--color-accent)" />}
            </g>
          ))}
        </svg>

        <p className="h-5 text-sm text-danger">
          {result && !result.passed ? `Red lines are wrong. ${result.missing} line(s) missing.` : message}
        </p>

        {result?.passed ? (
          <>
            <p className="text-accent">Traced from memory! The next constellation is open.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <NextStep slug={slug} />
              <Link href="/" className="rounded-full border border-panel/20 px-4 py-1 text-sm">Back to my sky</Link>
            </div>
          </>
        ) : stage === 2 ? (
          <button className={button} onClick={check} disabled={drawn.length === 0}>Check my drawing</button>
        ) : (
          <button className={button} disabled={stage === 1 && drawn.length < answer.size}
            onClick={() => { setStage(stage + 1); setDrawn([]); setFirst(null); setMessage(""); }}>
            Next
          </button>
        )}

        <div className="flex items-center" aria-label={`Stage ${stage + 1} of 3`}>
          {[0, 1, 2].map((n) => (
            <div key={n} className="flex items-center">
              {n > 0 && <span className="h-px w-12 bg-muted/40" />}
              <span className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                n === stage ? "border-ink bg-ink text-night" : "border-muted/40 text-muted"}`}>
                {n + 1}
              </span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}