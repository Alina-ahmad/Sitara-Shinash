

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import NavBar from "@/components/Navbar";
import StarrySky from "@/components/StarrySky";
import DSALab from "@/components/DSALab";
import type { Star } from "@/components/Constellation3D";

const Constellation3D = dynamic(() => import("@/components/Constellation3D"), {
  ssr: false,
  loading: () => <p className="flex h-full items-center justify-center text-muted">Preparing your sky...</p>,
});

type Data = {
  name: string;
  stars: Star[];
  lines: [number, number][];
  bfs: string[];
  dfs: string[];
  brightness: { results: string[]; visited: number };
};

const TABS = ["Star", "Brightness", "Traverse"] as const;

export default function ConstellationPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("Star");
  const [selected, setSelected] = useState<Star | null>(null);
  const [max, setMax] = useState(6);
  const [order, setOrder] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [showLab, setShowLab] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ max: String(max) });
    if (selected) query.set("start", String(selected.hipId));

    fetch(`/api/constellations/${slug}?${query}`, { signal: controller.signal })
      .then(async (res) => {
        const json = await res.json();
        if (res.ok) setData(json);
        else setError(json.error);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError("Unable to load this constellation.");
      });

    return () => controller.abort();
  }, [slug, max, selected]);

  // Light up one more star every 300 ms.
  useEffect(() => {
    if (step >= order.length) return;
    const timer = setTimeout(() => setStep((s) => s + 1), 300);
    return () => clearTimeout(timer);
  }, [step, order]);

  function play(next: string[]) {
    setOrder(next);
    setStep(0);
  }

  function choose(star: Star) {
    setSelected(star);
    setTab("Star");
    play([]);
  }

  if (error || !data) {
    return (
      <main className="min-h-screen bg-night p-6 text-ink">
        <p>{error || "Loading the sky..."}</p>
        {error && <Link href="/" className="underline">Back to your sky</Link>}
      </main>
    );
  }

  const seen = order.slice(0, step);
  const pill = "rounded-full border border-panel/20 px-4 py-1 text-sm hover:border-accent";

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-night text-ink">
      <StarrySky />
      <NavBar />

      {/* The sky, with the title and tools floating over it */}
      {/* One wide window of sky that takes the space left over */}
      <section className="relative mx-4 mt-4 min-h-0 flex-1 overflow-hidden rounded-3xl border border-panel/15 bg-panel/5 md:mx-10">
        <Constellation3D
          stars={data.stars}
          lines={data.lines}
          selectedHipId={selected?.hipId ?? null}
          seenStars={seen}
          highlightedStars={data.brightness.results}
          onSelect={choose}
          onClear={() => setSelected(null)}
        />

        <h1 className="logo-text pointer-events-none absolute left-6 top-5 text-3xl font-bold md:text-4xl">
          {data.name}
        </h1>

        <aside className="absolute inset-x-3 bottom-3 rounded-2xl border border-panel/15 bg-night/60 p-4 backdrop-blur-md md:inset-x-auto md:bottom-auto md:right-4 md:top-4 md:w-72">
          <div className="mb-4 flex justify-between border-b border-panel/15">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`pb-2 text-sm ${t === tab ? "border-b-2 border-accent" : "text-muted"}`}>
                {t}
              </button>
            ))}
          </div>

          {tab === "Star" && (selected ? (
            <>
              <h2 className="text-xl font-bold">{selected.name}</h2>
              <p className="mt-1 text-sm text-muted">Magnitude {selected.magnitude}</p>
              <p className="text-sm text-muted">HIP {selected.hipId}</p>
            </>
          ) : (
            <p className="text-sm text-muted">Tap a star to meet it.</p>
          ))}

          {tab === "Brightness" && (
            <>
              <label className="block text-sm">
                Magnitude up to {max}
                <input type="range" min="0" max="6" step="0.5" value={max}
                  onChange={(e) => setMax(Number(e.target.value))}
                  className="mt-3 w-full accent-accent" />
              </label>
              <p className="mt-2 text-xs text-muted">
                BST found {data.brightness.results.length} stars, visiting{" "}
                {data.brightness.visited} of {data.stars.length} nodes.
              </p>
            </>
          )}

          {tab === "Traverse" && (
            <>
              <div className="flex gap-2">
                <button className={pill} onClick={() => play(data.bfs)}>BFS</button>
                <button className={pill} onClick={() => play(data.dfs)}>DFS</button>
                <button className={pill} onClick={() => play([])}>Reset</button>
              </div>
              <p className="mt-3 max-h-40 overflow-y-auto text-sm text-muted">
                {seen.length ? seen.join(" → ") : "Watch the stars light up in order."}
              </p>
            </>
          )}
        </aside>
      </section>

      {/* What to do next */}
      <div className="relative flex flex-wrap justify-center gap-4 p-4">
        <Link href={`/constellations/${slug}/lesson`} className={pill}>Read the lesson</Link>
        <Link href={`/constellations/${slug}/quiz`}
          className="rounded-full bg-accent px-5 py-1 text-sm font-semibold text-accent-ink">
          Take the quiz →
        </Link>
        <button className={pill} onClick={() => setShowLab(!showLab)}>
          {showLab ? "Hide DSA Lab" : "Open DSA Lab"}
        </button>
      </div>

      {showLab && (
        <div className="fixed inset-0 z-20 overflow-y-auto bg-night/90 p-4">
          <div className="mx-auto max-w-5xl">
            <button className={`${pill} mb-3`} onClick={() => setShowLab(false)}>✕ Close lab</button>
          <DSALab stars={data.stars} lines={data.lines}
            selectedHipId={selected?.hipId ?? null}
            onSelect={(id) => {
              const star = data.stars.find((s) => s.hipId === id);
              if (star) choose(star);
            }} />
          </div>
        </div>
      )}
    </main>
  );
}