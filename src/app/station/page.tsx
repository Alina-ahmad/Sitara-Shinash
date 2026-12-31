"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import NavBar from "@/components/Navbar";
import StarrySky from "@/components/StarrySky";
import BadgeShelf from "@/components/BadgeShelf";
import { Trie } from "@/lib/dsa/Trie";
import type { Community } from "@/server/services/communityService";

export default function StationPage() {
  const [data, setData] = useState<Community | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [visiting, setVisiting] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/leaderboard");
    const json = await res.json();
    if (res.ok) setData(json);
    else setError(json.error);
  }, []);

  useEffect(() => {
    load().catch(() => setError("Unable to load your station."));
  }, [load]);

  // A Trie of usernames for search-as-you-type.
  const trie = useMemo(() => {
    const trie = new Trie();
    data?.players.forEach((p, i) => trie.insert(p.username, i));
    return trie;
  }, [data]);

  async function saveUsername(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const res = await fetch("/api/username", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
    });
    if (res.ok) await load();
    else setError((await res.json()).error);
  }

  const results = data && query ? trie.search(query.trim()).slice(0, 5).map((i) => data.players[i]) : [];
  const friend = data?.players.find((p) => p.username === visiting);
  const field = "rounded-full border border-panel/20 bg-panel/5 px-5 py-2 outline-none focus:border-accent";

  return (
    <main className="relative min-h-screen bg-night text-ink">
      <StarrySky />
      <NavBar />
      <div className="relative mx-auto max-w-4xl p-6 text-center">
        <h1 className="logo-text mb-4 text-3xl font-bold">
          {friend ? `${friend.name}'s Space Station` : "My Space Station"}
        </h1>

        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Find a stargazer by username" aria-label="Search usernames" className={field} />
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {results.map((p) => (
            <button key={p.username} onClick={() => { setVisiting(p.username); setQuery(""); }}
              className="rounded-full border border-accent px-4 py-1 text-sm">@{p.username}</button>
          ))}
          {query && results.length === 0 && <p className="text-sm text-muted">Nobody found.</p>}
        </div>

        {error && <p className="mt-3 text-danger">{error}</p>}
        {!data && !error && <p className="mt-6">Loading...</p>}

        {data && !data.me.username && (
          <form onSubmit={saveUsername} className="mt-4 flex flex-wrap justify-center gap-2">
            <input name="username" placeholder="Choose your username" required className={field} />
            <button className="rounded-full bg-accent px-5 py-2 font-semibold text-accent-ink">Save</button>
          </form>
        )}

        {data && (
          <div className="mt-8">
            <BadgeShelf badges={friend ? friend.badges : data.me.badges} constellations={data.constellations} />
          </div>
        )}
        {friend && <button onClick={() => setVisiting("")} className="mt-4 underline">Back to my station</button>}
      </div>
    </main>
  );
}