"use client";

import { useEffect, useState } from "react";
import StarrySky from "@/components/StarrySky";

type SkyEvent = { name: string; type: string; date: string; visibility: string };

const format = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "full", timeStyle: "short", timeZone: "Asia/Karachi",
});

export default function CalendarPage() {
  const [events, setEvents] = useState<SkyEvent[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/events")
      .then(async (res) => {
        const json = await res.json();
        if (res.ok) setEvents(json);
        else setError(json.error);
      })
      .catch(() => setError("Unable to load events."));
  }, []);

  const daysLeft = (date: string) =>
    Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);

  return (
    <main className="relative min-h-screen bg-night p-6 text-ink">
      <StarrySky />
      <div className="relative mx-auto max-w-2xl">
        <h1 className="logo-text mb-1 text-3xl font-bold">Sky Calendar</h1>
        <p className="mb-6 text-muted">Upcoming events for Faisalabad (Pakistan time)</p>
        {error && <p className="text-danger">{error}</p>}
        {!events && !error && <p>Loading...</p>}
        {events?.length === 0 && <p>No upcoming events.</p>}
        {events?.map((e, i) => (
          <article key={e.name + e.date}
            className="mb-4 rounded-2xl border border-panel/15 bg-panel/5 p-5 backdrop-blur-md">
            {i === 0 && <p className="text-sm font-semibold text-accent">Next up</p>}
            <h2 className="text-xl font-bold">{e.name}</h2>
            <p className="text-sm text-muted">{e.type} · {format.format(new Date(e.date))}</p>
            <p className="mt-2">{e.visibility}</p>
            <p className="mt-2 text-accent">In {daysLeft(e.date)} day(s)</p>
          </article>
        ))}
      </div>
    </main>
  );
}