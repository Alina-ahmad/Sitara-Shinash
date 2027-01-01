"use client";

import { useEffect, useState } from "react";

export type Challenge = {
  name: string;
  progress: { quiz: boolean; trace: boolean; names: boolean };
  lines: number[][];
  stars: { hipId: number; ra: number; dec: number; magnitude: number; ask: boolean }[];
};

export function useChallenge(slug: string) {
  const [data, setData] = useState<Challenge | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`/api/constellations/${slug}/challenge`)
      .then(async (res) => {
        const json = await res.json();
        if (res.ok) setData(json);
        else setError(json.error);
      })
      .catch(() => setError("Unable to load."));
  }, [slug]);
  return { data, error };
}

export async function submit(slug: string, body: object) {
  const res = await fetch(`/api/constellations/${slug}/challenge`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.ok ? res.json() : null;
}

/** Flattens sky positions into a 200 x 200 picture. */
export function project(stars: Challenge["stars"]) {
  const r = Math.PI / 180;
  let cx = 0, cy = 0, cz = 0;
  for (const s of stars) {
    cx += Math.cos(s.dec * r) * Math.cos(s.ra * r);
    cy += Math.cos(s.dec * r) * Math.sin(s.ra * r);
    cz += Math.sin(s.dec * r);
  }
  const ra0 = Math.atan2(cy, cx);
  const dec0 = Math.atan2(cz, Math.hypot(cx, cy));
  const flat = stars.map((s) => {
    const d = s.dec * r, a = s.ra * r - ra0;
    return { ...s, x: -Math.cos(d) * Math.sin(a),
      y: -(Math.cos(dec0) * Math.sin(d) - Math.sin(dec0) * Math.cos(d) * Math.cos(a)) };
  });
  const xs = flat.map((s) => s.x), ys = flat.map((s) => s.y);
  const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1;
  return flat.map((s) => ({ ...s, x: 100 + ((s.x - midX) / size) * 180, y: 100 + ((s.y - midY) / size) * 180 }));
}