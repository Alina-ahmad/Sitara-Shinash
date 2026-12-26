"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import StarrySky from "@/components/StarrySky";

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
  const button = "rounded-lg bg-accent px-4 py-2 font-semibold text-accent-ink disabled:opacity-40";

  return (
    <main className="relative min-h-screen bg-night p-6 text-ink">
      <StarrySky />
      <div className="relative mx-auto max-w-xl">
        <Link href={`/constellations/${slug}`} className="underline">← Back to the sky</Link>
        {error && <p className="mt-4 text-danger">{error}</p>}
        {!data && !error && <p className="mt-4">Loading...</p>}
        {data && !section && <p className="mt-4">No lesson yet.</p>}

        {data && section && (
          <article className="mt-4 rounded-2xl border border-panel/15 bg-panel/5 p-6 backdrop-blur-md">
            <p className="text-sm text-muted">{data.name} · {page + 1} of {data.lesson.length}</p>
            <h1 className="logo-text my-3 text-2xl font-bold">{section.heading}</h1>
            <p className="leading-relaxed">{section.body}</p>
            <div className="mt-6 flex justify-between">
              <button className={button} disabled={page === 0} onClick={() => setPage(page - 1)}>Back</button>
              {last ? (
                <Link href={`/constellations/${slug}/quiz`} className={button}>Take the quiz →</Link>
              ) : (
                <button className={button} onClick={() => setPage(page + 1)}>Next</button>
              )}
            </div>
          </article>
        )}
      </div>
    </main>
  );
}