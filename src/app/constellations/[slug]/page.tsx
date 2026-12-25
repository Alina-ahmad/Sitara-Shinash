"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";

import type { Star } from "@/components/Constellation3D";
import DSALab from "@/components/DSALab";

const Constellation3D = dynamic(() => import("@/components/Constellation3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[600px] items-center justify-center rounded-xl bg-slate-950 text-amber-300">
      Preparing your night sky...
    </div>
  ),
});

type Data = {
  name: string;
  stars: Star[];
  lines: [number, number][];
  bfs: string[];
  dfs: string[];
  brightness: { results: string[]; visited: number };
};

type ApiData = {
  name?: string;
  stars?: Star[];
  lines?: number[][];
  bfs?: string[];
  dfs?: string[];
  brightness?: { results?: string[]; visited?: number };
  error?: string;
};

export default function ConstellationPage() {
  const { slug } = useParams<{ slug: string }>();

  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Star | null>(null);
  const [max, setMax] = useState(6);
  const [order, setOrder] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Fetch constellation data.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchConstellation() {
      setLoading(true);
      setError("");

      try {
        const query = new URLSearchParams({ max: String(max) });
        if (selected?.hipId !== undefined) query.set("start", String(selected.hipId));

        const res = await fetch(
          `/api/constellations/${encodeURIComponent(slug)}?${query.toString()}`,
          { signal: controller.signal }
        );
        const json: ApiData = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load constellation.");

        // Keep only complete stars.
        const validStars = (json.stars ?? []).filter(
          (star) =>
            Number.isInteger(star.hipId) &&
            typeof star.name === "string" &&
            Number.isFinite(star.ra) &&
            Number.isFinite(star.dec) &&
            Number.isFinite(star.magnitude)
        );
        const validIds = new Set(validStars.map((star) => star.hipId));

        // Keep only valid connections.
        const validLines = (json.lines ?? []).filter(
          (line): line is [number, number] =>
            Array.isArray(line) &&
            line.length === 2 &&
            validIds.has(line[0]) &&
            validIds.has(line[1]) &&
            line[0] !== line[1]
        );

        setData({
          name: json.name || "Unknown Constellation",
          stars: validStars,
          lines: validLines,
          bfs: json.bfs ?? [],
          dfs: json.dfs ?? [],
          brightness: {
            results: json.brightness?.results ?? [],
            visited: json.brightness?.visited ?? 0,
          },
        });
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message || "Unable to load constellation.");
          setData(null);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchConstellation();
    return () => controller.abort();
  }, [slug, max, selected?.hipId]);

  // Animate BFS / DFS traversal.
  useEffect(() => {
    if (!playing) return;
    if (step >= order.length) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep((previous) => previous + 1), 300);
    return () => clearTimeout(timer);
  }, [step, order, playing]);

  function play(next: string[]) {
    setOrder(next);
    setStep(0);
    setPlaying(next.length > 0);
  }

  function reset() {
    setOrder([]);
    setStep(0);
    setPlaying(false);
  }

  // The 3D view sends a whole star.
  function selectStarObject(star: Star) {
    setSelected(star);
    reset();
  }

  // DSALab sends only the HIP ID.
  function selectStarById(hipId: number) {
    const star = data?.stars.find((item) => item.hipId === hipId);
    if (star) selectStarObject(star);
  }

  // Initial loading state.
  if (loading && !data) {
    return (
      <main className="min-h-screen bg-slate-950 p-6 text-white">
        <p>Loading the sky...</p>
      </main>
    );
  }

  // Error or empty state.
  if (!data || data.stars.length === 0) {
    return (
      <main className="min-h-screen bg-slate-950 p-6 text-white">
        <p className="text-red-400">{error || "No stars found."}</p>
        <Link href="/login" className="underline">Go to login</Link>
      </main>
    );
  }

  const seen = order.slice(0, step);
  const button =
    "rounded-lg bg-amber-400 px-4 py-2 font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-slate-100 md:p-6">
      {/* HEADER */}
      <header className="mb-6">
        <p className="text-sm uppercase tracking-widest text-amber-400">
          Sitara Shinash · Night Sky
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white md:text-4xl">{data.name}</h1>
        <p className="mt-2 text-sm text-slate-400">
          Explore the constellation, discover its stars, and understand the algorithms
          behind the night sky.
        </p>
        {/* {loading && (
          <p className="mt-2 text-xs text-amber-300">Updating constellation data...</p>
        )} */}
      </header>

      {/* SPLIT SCREEN */}
      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
        {/* LEFT: 3D EXPLORATION */}
        <section className="min-w-0 md:sticky md:top-5">
          <div className="mb-3">
            <h2 className="text-lg font-bold text-white">3D Sky Exploration</h2>
            <p className="text-xs text-slate-400">
              Rotate, zoom, pan, and click individual stars.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-800">
            <Constellation3D
              stars={data.stars}
              lines={data.lines}
              selectedHipId={selected?.hipId ?? null}
              seenStars={seen}
              highlightedStars={data.brightness.results}
              onSelect={selectStarObject}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            {[
              ["Total Stars", data.stars.length],
              ["Connections", data.lines.length],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <p className="text-xs text-slate-400">{label}</p>
                <p className="mt-1 text-xl font-bold text-amber-300">{value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT: INFORMATION DASHBOARD */}
        <section className="min-w-0 space-y-5">
          {/* SELECTED STAR */}
          <div className="rounded-2xl border border-amber-400/20 bg-slate-900 p-5">
            <p className="text-xs uppercase tracking-widest text-amber-400">Star Information</p>

            {selected ? (
              <>
                <div className="mt-2 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {selected.name || `HIP ${selected.hipId}`}
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">HIP {selected.hipId}</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelected(null);
                      reset();
                    }}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Clear
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {[
                    ["Magnitude", selected.magnitude],
                    ["HIP ID", selected.hipId],
                    ["Right Ascension", selected.ra],
                    ["Declination", selected.dec],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-slate-950 p-3">
                      <p className="text-xs text-slate-400">{label}</p>
                      <p className="mt-1 font-semibold text-amber-300">{value}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-4 rounded-xl bg-slate-950 p-5 text-center">
                <p className="text-amber-300">✦</p>
                <p className="mt-2 font-semibold text-white">Select a star to explore</p>
                <p className="mt-1 text-sm text-slate-400">
                  Click any star in the 3D constellation to discover its astronomical
                  information.
                </p>
              </div>
            )}
          </div>

          {/* BRIGHTNESS EXPLORER */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-lg font-bold text-amber-300">Brightness Explorer</h2>
            <p className="mt-1 text-sm text-slate-400">
              Explore stars by apparent magnitude. Lower magnitude means greater brightness.
            </p>

            <label className="mt-5 block">
              <span className="flex items-center justify-between text-sm text-slate-300">
                Maximum magnitude
                <span className="font-bold text-amber-300">{max}</span>
              </span>
              <input
                type="range"
                min="0"
                max="6"
                step="0.5"
                value={max}
                onChange={(event) => {
                  setMax(Number(event.target.value));
                  reset();
                }}
                className="mt-3 w-full accent-amber-400"
              />
            </label>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                ["Matching Stars", data.brightness.results.length],
                ["Nodes Visited", data.brightness.visited],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-slate-950 p-3">
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="mt-1 text-2xl font-bold text-amber-300">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs text-slate-400">Highlighted stars</p>
              <div className="flex flex-wrap gap-2">
                {data.brightness.results.length > 0 ? (
                  data.brightness.results.map((name) => (
                    <span
                      key={name}
                      className="rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs text-sky-300"
                    >
                      {name}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">No matching stars.</span>
                )}
              </div>
            </div>
          </div>

          {/* GRAPH TRAVERSAL OVERVIEW */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-lg font-bold text-amber-300">Graph Traversal Overview</h2>
            <p className="mt-1 text-sm text-slate-400">
              Visualize how graph traversal algorithms explore connected stars.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <button className={button} onClick={() => play(data.bfs)} disabled={data.bfs.length === 0}>
                Run BFS
              </button>
              <button className={button} onClick={() => play(data.dfs)} disabled={data.dfs.length === 0}>
                Run DFS
              </button>
              <button
                onClick={reset}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
              >
                Reset
              </button>
            </div>

            <div className="mt-5 rounded-lg bg-slate-950 p-4">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Traversal progress</span>
                <span>{seen.length}/{order.length}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: order.length ? `${(seen.length / order.length) * 100}%` : "0%" }}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {seen.length > 0 ? (
                  seen.map((name, index) => (
                    <span
                      key={`${name}-${index}`}
                      className="rounded-lg bg-amber-400/10 px-3 py-2 text-xs text-amber-300"
                    >
                      {name}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    Run BFS or DFS to see the traversal order.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3 flex justify-between text-xs text-slate-400">
              <span>
                Algorithm: {playing ? "Running" : order.length ? "Completed" : "Not started"}
              </span>
              <span>{seen.length} stars visited</span>
            </div>
          </div>
        </section>
      </div>

      {/* FULL-WIDTH DSA LAB */}
      <section className="mt-10">
        <DSALab
          stars={data.stars}
          lines={data.lines}
          selectedHipId={selected?.hipId ?? null}
          onSelect={selectStarById}
        />
      </section>

      {/* QUIZ */}
      <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/20 bg-slate-900 p-5">
        <div>
          <h2 className="text-lg font-bold text-white">Ready to test your knowledge?</h2>
          <p className="mt-1 text-sm text-slate-400">
            Complete the constellation quiz to unlock your next discovery.
          </p>
        </div>
        <Link
          href={`/constellations/${slug}/quiz`}
          className="rounded-lg bg-amber-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-amber-300"
        >
          Take the quiz →
        </Link>
      </section>
    </main>
  );
}