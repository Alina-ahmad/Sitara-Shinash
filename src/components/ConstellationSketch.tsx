type Star = { hipId: number; ra: number; dec: number; magnitude: number };

const rad = Math.PI / 180;

export default function ConstellationSketch({ stars, lines }: { stars: Star[]; lines: number[][] }) {
  if (stars.length === 0) return null;

  // 1. Find the middle of the constellation (average direction in 3D).
  let cx = 0, cy = 0, cz = 0;
  for (const s of stars) {
    cx += Math.cos(s.dec * rad) * Math.cos(s.ra * rad);
    cy += Math.cos(s.dec * rad) * Math.sin(s.ra * rad);
    cz += Math.sin(s.dec * rad);
  }
  const ra0 = Math.atan2(cy, cx);
  const dec0 = Math.atan2(cz, Math.hypot(cx, cy));

  // 2. Flatten the sky around that middle point, like looking straight at it.
  const flat = stars.map((s) => {
    const d = s.dec * rad;
    const a = s.ra * rad - ra0;
    return {
      ...s,
      x: -Math.cos(d) * Math.sin(a), // east is on the left in the sky
      y: -(Math.cos(dec0) * Math.sin(d) - Math.sin(dec0) * Math.cos(d) * Math.cos(a)),
    };
  });

  // 3. Stretch the drawing to fill a 200 x 200 picture.
  const xs = flat.map((s) => s.x);
  const ys = flat.map((s) => s.y);
  const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1;
  const points = flat.map((s) => ({
    ...s,
    x: 100 + ((s.x - midX) / size) * 170,
    y: 100 + ((s.y - midY) / size) * 170,
  }));
  const byId = (id: number) => points.find((s) => s.hipId === id);

  return (
    <svg viewBox="0 0 200 200" className="h-auto w-full" aria-hidden="true">
      {lines.map(([a, b]) => {
        const from = byId(a);
        const to = byId(b);
        if (!from || !to) return null;
        return (
          <line key={`${a}-${b}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y}
            stroke="var(--color-accent)" strokeOpacity="0.5" />
        );
      })}
      {points.map((s) => (
        <circle key={s.hipId} cx={s.x} cy={s.y}
          r={Math.max(1.5, 5 - s.magnitude * 0.8)} fill="var(--color-star)"
          style={{ filter: "drop-shadow(0 0 4px var(--color-star))" }} />
      ))}
    </svg>
  );
}