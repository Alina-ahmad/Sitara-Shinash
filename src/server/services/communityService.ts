import db from "@/server/config/db";
import User from "@/server/models/User";
import { listConstellations } from "@/server/services/constellationList";
import { MinHeap } from "@/lib/dsa/MinHeap";

export async function getCommunity(userId: string) {
  await db();
  const [users, constellations] = await Promise.all([
    User.find().select("name username achievements quizResults").lean(),
    listConstellations(),
  ]);

  const all = users.map((u) => {
    const badges: string[] = u.achievements ?? [];
    const results = u.quizResults ?? [];
    const points =
      badges.length * 500 +
      results.filter((r) => r.passed).length * 100 +
      results.reduce((sum, r) => sum + r.bestScore, 0);
    return { id: String(u._id), username: u.username ?? "", name: u.name, badges, points };
  });

  // Only people who chose a username appear publicly.
  const listed = all.filter((p) => p.username);

  // A min heap on NEGATIVE points gives the highest score first.
  const heap = new MinHeap((p: (typeof all)[number]) => -p.points, listed);
  const players = heap.smallest(listed.length).map(({ username, name, badges, points }, i) =>
    ({ rank: i + 1, username, name, badges, points }));

  const me = all.find((p) => p.id === userId);
  return {
    me: { username: me?.username ?? "", badges: me?.badges ?? [] },
    players,
    constellations,
  };
}

export type Community = Awaited<ReturnType<typeof getCommunity>>;