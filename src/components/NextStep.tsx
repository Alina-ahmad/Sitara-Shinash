"use client";

import Link from "next/link";
import { useChallenge } from "@/lib/challenge";

export default function NextStep({ slug }: { slug: string }) {
  const { data } = useChallenge(slug);
  if (!data) return null;
  const { quiz, trace, names } = data.progress;

  const [path, label] = !quiz ? ["quiz", "Take the quiz (1/3)"]
    : !trace ? ["trace", "Trace it (2/3)"]
    : !names ? ["names", "Name the stars (3/3)"]
    : ["names", "★ Badge earned"];

  return (
    <Link href={`/constellations/${slug}/${path}`}
      className="rounded-full bg-accent px-5 py-1 text-sm font-semibold text-accent-ink">
      {label}
    </Link>
  );
}