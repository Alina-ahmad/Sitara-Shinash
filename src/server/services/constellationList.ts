import db from "@/server/config/db";
import Constellation from "@/server/models/Constellation";
import Star from "@/server/models/Star";

/** All constellations in learning order, each with its stars and lines. */
export async function listConstellations() {
  await db();
  const [constellations, stars] = await Promise.all([
    Constellation.find().select("-_id slug name order lines").sort({ order: 1 }).lean(),
    Star.find().select("-_id hipId constellation ra dec magnitude").lean(),
  ]);

  return constellations.map((c) => ({
    ...c,
    stars: stars.filter((s) => s.constellation === c.slug),
  }));
}