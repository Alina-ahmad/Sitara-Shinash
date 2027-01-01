"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import NavBar from "@/components/Navbar";
import StarrySky from "@/components/StarrySky";
import NextStep from "@/components/NextStep";

type Lesson = { name: string; lesson: { heading: string; body: string }[] };

export default function LessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<Lesson | null>(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetch(`/api/constellations/${slug}`)
      .then(async (res) => {
        const json = await res.json();
        if (res.ok) setData(json);
        else setError(json.error);
      })
      .catch(() => setError("Unable to load the lesson."));
  }, [slug]);

  const section = data?.lesson?.[page];
  const last = data ? page === data.lesson.length - 1 : false;
  const solid = "rounded-full bg-accent px-5 py-2 font-semibold text-accent-ink";
  const outline = "rounded-full border border-panel/20 px-5 py-2 text-sm hover:border-accent disabled:opacity-30";

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-night text-ink">
      <StarrySky />
      <NavBar />

      <div className="relative flex min-h-0 flex-1 flex-col items-center gap-3 p-4 text-center">
        <Link href={`/constellations/${slug}`} className={`${outline} self-start`}>
          ← Back to {data?.name ?? "the sky"}
        </Link>
        {data && <h1 className="logo-text text-2xl font-bold">Learn {data.name}</h1>}
        {error && <p className="text-danger">{error}</p>}
        {!data && !error && <p className="text-muted">Loading...</p>}
        {data && !section && <p>No lesson yet.</p>}

        {data && section && (
          <article className="min-h-0 w-full max-w-xl overflow-y-auto rounded-3xl border border-panel/15 bg-panel/5 p-8 backdrop-blur-md">
            <p className="text-xs uppercase tracking-widest text-muted">
              Part {page + 1} of {data.lesson.length}
            </p>
            <h2 className="my-4 text-2xl font-bold text-accent">{section.heading}</h2>
            <p className="text-lg leading-relaxed">{section.body}</p>

            <div className="mt-8 flex items-center justify-between gap-3">
              <button className={outline} disabled={page === 0} onClick={() => setPage(page - 1)}>Back</button>
              <div className="flex gap-2" aria-hidden="true">
                {data.lesson.map((s, i) => (
                  <span key={s.heading} className={`h-2 w-2 rounded-full ${i === page ? "bg-ink" : "bg-muted/30"}`} />
                ))}
              </div>
              {last ? (
                <NextStep slug={slug} />
              ) : (
                <button className={solid} onClick={() => setPage(page + 1)}>Next</button>
              )}
            </div>
          </article>
        )}
      </div>
    </main>
  );
}