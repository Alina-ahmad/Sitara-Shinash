"use client";

import { useEffect, useState } from "react";
import NavBar from "@/components/Navbar";
import StarrySky from "@/components/StarrySky";
import type { Community } from "@/server/services/communityService";

export default function LeaderboardPage() {
  const [data, setData] = useState<Community | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/leaderboard")
      .then(async (res) => {
        const json = await res.json();
        if (res.ok) setData(json);
        else setError(json.error);
      })
      .catch(() => setError("Unable to load the leaderboard."));
  }, []);

  return (
    <main className="relative min-h-screen bg-night text-ink">
      <StarrySky />
      <NavBar />
      <div className="relative mx-auto max-w-2xl p-6">
        <h1 className="logo-text mb-6 text-center text-3xl font-bold">Leaderboard</h1>
        {error && <p className="text-danger">{error}</p>}
        {!data && !error && <p>Loading...</p>}
        {data?.players.length === 0 && <p>Choose a username in your Space Station to appear here.</p>}
        <ol>
          {data?.players.slice(0, 20).map((p) => (
            <li key={p.username}
              className={`mb-3 flex items-center justify-between rounded-2xl border bg-panel/5 px-5 py-3 backdrop-blur-md ${
                p.username === data.me.username ? "border-accent" : "border-panel/15"
              }`}>
              <span><b className="mr-3 text-accent">#{p.rank}</b>@{p.username}</span>
              <span className="text-sm text-muted">🏅 {p.badges.length} · {p.points} pts</span>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}