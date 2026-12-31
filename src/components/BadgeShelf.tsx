import ConstellationSketch from "./ConstellationSketch";
import type { Community } from "@/server/services/communityService";

const titles: Record<string, string> = { orion: "Orioner" };

/** A glass display case with one glowing award per badge. */
export default function BadgeShelf({ badges, constellations }: {
  badges: string[];
  constellations: Community["constellations"];
}) {
  return (
    <div className="rounded-3xl border border-panel/20 bg-gradient-to-br from-panel/15 via-panel/5 to-panel/10 p-6 shadow-2xl backdrop-blur-md">
      {badges.length === 0 && <p className="text-center text-muted">No awards yet. Pass a pro level to light up this case.</p>}
      <div className="flex flex-wrap justify-center gap-8">
        {constellations.filter((c) => badges.includes(c.slug)).map((c) => (
          <figure key={c.slug} className="flex w-40 flex-col items-center">
            <div className="logo-glow w-full">
              <ConstellationSketch stars={c.stars} lines={c.lines} />
            </div>
            {/* the stand */}
            <figcaption className="w-full rounded-md border-t-2 border-accent bg-night/70 py-2 text-center">
              <span className="logo-text font-bold">{titles[c.slug] ?? `${c.name} Master`}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}