"use client";

import { useEffect, useMemo, useState } from "react";
import NavBar from "@/components/Navbar";
import StarrySky from "@/components/StarrySky";
import { HashTable } from "@/lib/dsa/HashTable";
import { Trie } from "@/lib/dsa/Trie";

type SkyEvent = { name: string; type: string; date: string; visibility: string };

const format = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "full", timeStyle: "short", timeZone: "Asia/Karachi",
});

const idOf = (e: SkyEvent) => e.name + e.date;
const daysLeft = (date: string) =>
  Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);

export default function CalendarPage() {
  const [events, setEvents] = useState<SkyEvent[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [pins, setPins] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/events")
      .then(async (res) => {
        const json = await res.json();
        if (res.ok) setEvents(json);
        else setError(json.error);
      })
      .catch(() => setError("Unable to load events."));

    // Pins are remembered in this browser.
    try {
      setPins(JSON.parse(localStorage.getItem("pinnedEvents") ?? "[]"));
    } catch {
      // nothing saved, or storage is blocked
    }
  }, []);

  // Build the Trie once, from every word in each event's name and type.
  const trie = useMemo(() => {
    const trie = new Trie();
    events?.forEach((e, i) => {
      for (const word of `${e.name} ${e.type}`.split(/[^a-z0-9]+/i)) trie.insert(word, i);
    });
    return trie;
  }, [events]);

  // Hash Table for a fast "is this pinned?" check.
  const pinned = new HashTable<boolean>();
  for (const id of pins) pinned.set(id, true);

  // Every typed word must match.
  const words = query.split(/[^a-z0-9]+/i).filter(Boolean);
  const matches = words.map((w) => trie.search(w));
  const found = (events ?? []).filter((_, i) => matches.every((ids) => ids.includes(i)));

  // Pinned first. Each group stays in the Min Heap's date order.
  const shown = [
    ...found.filter((e) => pinned.get(idOf(e))),
    ...found.filter((e) => !pinned.get(idOf(e))),
  ];

  function togglePin(id: string) {
    const next = pinned.get(id) ? pins.filter((p) => p !== id) : [...pins, id];
    setPins(next);
    try {
      localStorage.setItem("pinnedEvents", JSON.stringify(next));
    } catch {
      // the pin still works until the page is closed
    }
  }

  return (
    <main className="relative min-h-screen bg-night text-ink">
      <StarrySky />
      <NavBar />
      <div className="relative mx-auto max-w-2xl p-6">
        <h1 className="logo-text mb-1 text-3xl font-bold">Sky Calendar</h1>
        <p className="mb-4 text-muted">Upcoming sky events (Pakistan time)</p>

        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search: meteor, eclipse, Jupiter..." aria-label="Search events"
          className="mb-6 w-full rounded-full border border-panel/20 bg-panel/5 px-5 py-3 outline-none backdrop-blur-md focus:border-accent" />

        {error && <p className="text-danger">{error}</p>}
        {!events && !error && <p>Loading...</p>}
        {events && shown.length === 0 && <p>No matching events.</p>}

        {shown.map((e) => {
          const id = idOf(e);
          const isPinned = pinned.get(id) === true;
          return (
            <article key={id}
              className={`mb-4 rounded-2xl border bg-panel/5 p-5 backdrop-blur-md ${
                isPinned ? "border-accent" : "border-panel/15"
              }`}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-bold">{e.name}</h2>
                <button onClick={() => togglePin(id)} aria-pressed={isPinned}
                  className="shrink-0 text-sm text-accent">
                  {isPinned ? "📌 Pinned" : "Pin"}
                </button>
              </div>
              <p className="text-sm text-muted">{e.type} · {format.format(new Date(e.date))}</p>
              <p className="mt-2">{e.visibility}</p>
              <p className="mt-2 text-accent">In {daysLeft(e.date)} day(s)</p>
            </article>
          );
        })}
        <p className="mt-6 text-sm text-muted">
          Sky Event Almanacs Courtesy of Fred Espenak, www.AstroPixels.com
        </p>
      </div>
    </main>
  );
}