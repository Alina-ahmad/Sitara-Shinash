"use client";

import { useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import NavBar from "@/components/Navbar";
import StarrySky from "@/components/StarrySky";
import { useChallenge, project, submit } from "@/lib/challenge";

export default function NamesPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, error } = useChallenge(slug);
  const [names, setNames] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ results: Record<string, boolean>; passed: boolean } | null>(null);
  const [message, setMessage] = useState("");
  const [active, setActive] = useState<number | null>(null); // star being named

  if (!data) return <main className="min-h-screen bg-night p-6 text-ink">{error || "Loading..."}</main>;

  const stars = project(data.stars);
  const at = (id: number) => stars.find((s) => s.hipId === id)!;

  // Small labels sit beside their star, pushed down if two would overlap.
  const asked = stars.filter((s) => s.ask).sort((a, b) => a.y - b.y);
  const lowest = { left: -99, right: -99 };
  const labels = asked.map((star) => {
    const side = star.x < 100 ? "left" : "right";
    const y = Math.max(star.y, lowest[side] + 9);
    lowest[side] = y;
    return { star, y, x: side === "left" ? star.x - 7 : star.x + 7, anchor: side === "left" ? ("end" as const) : ("start" as const) };
  });
  const current = active ?? asked[0]?.hipId;

  function nextStar(event: FormEvent) {
    event.preventDefault(); // Enter moves to the next star
    const i = asked.findIndex((s) => s.hipId === current);
    setActive(asked[(i + 1) % asked.length].hipId);
  }

  async function check() {
    const reply = await submit(slug, { names });
    if (reply) setResult(reply);
    else setMessage("Finish the tracing level first.");
  }

  const colour = (id: number) =>
    !result ? "var(--color-muted)" : result.results[id] ? "#4ade80" : "var(--color-danger)";

  const pill = "rounded-full border border-panel/20 px-4 py-1 text-sm hover:border-accent";

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-night text-ink">
      <StarrySky />
      <NavBar />
      <div className="relative flex min-h-0 flex-1 flex-col items-center gap-2 p-3 text-center">
        <Link href={`/constellations/${slug}`} className={`${pill} self-start`}>← Back to {data.name}</Link>
        <h1 className="logo-text text-xl font-bold">Name the stars (3/3)</h1>
        <p className="text-sm text-muted">Tap a star, type its name, press Enter.</p>

        <svg viewBox="-60 -10 320 220" className="min-h-0 w-full max-w-3xl flex-1">
          {data.lines.map(([a, b]) => (
            <line key={`${a}-${b}`} x1={at(a).x} y1={at(a).y} x2={at(b).x} y2={at(b).y}
              stroke="var(--color-star)" strokeOpacity="0.25" strokeWidth="0.6" />
          ))}
          {stars.map((s) => (
            <circle key={s.hipId} cx={s.x} cy={s.y} r={Math.max(1.2, 3.5 - s.magnitude * 0.6)}
              fill="var(--color-star)" />
          ))}
          {labels.map(({ star, x, y, anchor }) => (
            <g key={star.hipId} className="cursor-pointer" onClick={() => setActive(star.hipId)}>
              {star.hipId === current && (
                <circle cx={star.x} cy={star.y} r="6" fill="none" stroke="var(--color-accent)" strokeWidth="0.6" />
              )}
              <circle cx={star.x} cy={star.y} r="6" fill="transparent" />
              <text x={x} y={y + 2} textAnchor={anchor} fontSize="6"
                fill={star.hipId === current && !result ? "var(--color-accent)" : colour(star.hipId)}>
                {names[star.hipId] || "_ _ _"}
              </text>
            </g>
          ))}
        </svg>

        <p className="h-5 text-sm text-danger">
          {result && !result.passed ? "Tap the red names and try again." : message}
        </p>

        {result?.passed ? (
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/station" className="rounded-full bg-accent px-5 py-1 font-semibold text-accent-ink">
              🏅 See your badge
            </Link>
            <Link href="/" className={pill}>Back to my sky</Link>
          </div>
        ) : (
          <form onSubmit={nextStar} className="flex flex-wrap justify-center gap-2">
            <input autoFocus autoComplete="off" aria-label="Name of the circled star"
              placeholder="Name of the circled star" value={names[current] ?? ""}
              onChange={(e) => { setNames({ ...names, [current]: e.target.value }); setResult(null); }}
              className="rounded-full border border-panel/20 bg-panel/5 px-4 py-1 outline-none focus:border-accent" />
            <button type="button" onClick={check}
              className="rounded-full bg-accent px-5 py-1 font-semibold text-accent-ink">Check names</button>
          </form>
        )}
      </div>
    </main>
  );
}