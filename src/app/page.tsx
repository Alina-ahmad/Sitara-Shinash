import Link from "next/link";
import { redirect } from "next/navigation";
import ConstellationSketch from "@/components/ConstellationSketch";
import NavBar from "@/components/Navbar";
import StarrySky from "@/components/StarrySky";
import { getCurrentUser } from "@/server/middleware/getCurrentUser";
import { listConstellations } from "@/server/services/constellationList";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const constellations = await listConstellations();

  return (
    <main className="relative min-h-screen bg-night text-ink">
      <StarrySky />
      <NavBar />

      <div className="relative mx-auto max-w-6xl px-6 py-8">
        <header className="mb-10 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-muted">Welcome, {user.name}</p>
          <p className="mt-2 text-xs text-muted opacity-70">Choose a constellation in your sky</p>
        </header>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {constellations.map((c, i) => {
            const open = user.unlockedConstellations.includes(c.slug);
            const passed = user.quizResults.some((r) => r.constellation === c.slug && r.passed);

            const content = (
              <>
                <div className={open ? "w-44 max-w-full transition duration-500 group-hover:scale-110" : "w-44 max-w-full opacity-25"}>
                  <ConstellationSketch stars={c.stars} lines={c.lines} />
                </div>
                <h2 className={`logo-text mt-3 text-base font-bold ${open ? "" : "opacity-40"}`}>
                  {c.name}
                </h2>
                <p className="mt-1 text-xs text-muted opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  {!open ? "🔒 Locked" : passed ? "✓ Visit again" : "Explore →"}
                </p>
              </>
            );

            // Every second one sits a little lower, so it doesn't look like a grid.
            const place = `group flex flex-col items-center ${i % 2 ? "md:translate-y-8" : ""}`;

            return open ? (
              <Link key={c.slug} href={`/constellations/${c.slug}`} className={place}>{content}</Link>
            ) : (
              <div key={c.slug} className={place}>{content}</div>
            );
          })}
        </div>
      </div>
    </main>
  );
}