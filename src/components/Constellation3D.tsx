// "use client";

// import { useMemo } from "react";
// import { Canvas } from "@react-three/fiber";
// import {
//   OrbitControls,
//   Stars as BackgroundStars,
//   Line,
//   Html,
// } from "@react-three/drei";

// export type Star = {
//   hipId: number;
//   name: string;
//   ra: number;
//   dec: number;
//   magnitude: number;
// };

// type Position = [number, number, number];

// interface Props {
//   stars: Star[];
//   lines: number[][];
//   selectedHipId: number | null;
//   seenStars: string[];
//   highlightedStars: string[];
//   onSelect: (star: Star) => void;
// }

// function getPosition(star: Star, centerRa: number): Position {
//   const ra = (star.ra * Math.PI) / 180 - centerRa;
//   const dec = (star.dec * Math.PI) / 180;
//   const radius = 8;

//   return [
//     -radius * Math.cos(dec) * Math.sin(ra),
//     radius * Math.sin(dec),
//     radius * Math.cos(dec) * Math.cos(ra),
//   ];
// }

// function StarPoint({
//   star,
//   position,
//   selected,
//   seen,
//   bright,
//   onSelect,
// }: {
//   star: Star;
//   position: Position;
//   selected: boolean;
//   seen: boolean;
//   bright: boolean;
//   onSelect: () => void;
// }) {
//   const size = Math.max(
//     0.045,
//     0.07 + (6 - star.magnitude) * 0.018
//   );

//   const color = selected
//     ? "#fbbf24"
//     : seen
//       ? "#a3e635"
//       : bright
//         ? "#38bdf8"
//         : "#ffffff";

//   return (
//     <group position={position}>
//       {/* Glow */}
//       {(selected || seen || bright) && (
//         <mesh>
//           <sphereGeometry args={[size * 3, 20, 20]} />
//           <meshBasicMaterial
//             color={color}
//             transparent
//             opacity={selected ? 0.2 : 0.12}
//             depthWrite={false}
//           />
//         </mesh>
//       )}

//       {/* Main star */}
//       <mesh
//         onClick={(event) => {
//           event.stopPropagation();
//           onSelect();
//         }}
//       >
//         <sphereGeometry args={[size, 24, 24]} />
//         <meshStandardMaterial
//           color={color}
//           emissive={color}
//           emissiveIntensity={
//             selected ? 3 : seen ? 2 : bright ? 1.8 : 0.8
//           }
//           transparent
//           opacity={selected || seen || bright ? 1 : 0.75}
//         />
//       </mesh>

//       {/* Selection ring */}
//       {selected && (
//         <mesh>
//           <ringGeometry args={[size * 1.8, size * 2.1, 32]} />
//           <meshBasicMaterial
//             color="#fbbf24"
//             side={2}
//             transparent
//             opacity={0.9}
//           />
//         </mesh>
//       )}

//       {/* Selected star name */}
//       {selected && (
//         <Html
//           position={[0, size * 3, 0]}
//           center
//           distanceFactor={12}
//           style={{ pointerEvents: "none" }}
//         >
//           <div className="whitespace-nowrap rounded-md border border-amber-400/40 bg-slate-950/95 px-3 py-1.5 text-xs font-semibold text-amber-300 shadow-lg">
//             {star.name}
//           </div>
//         </Html>
//       )}
//     </group>
//   );
// }

// export default function Constellation3D({
//   stars,
//   lines,
//   selectedHipId,
//   seenStars,
//   highlightedStars,
//   onSelect,
// }: Props) {
//   const positions = useMemo(() => {
//     if (!stars.length) {
//       return new Map<number, Position>();
//     }

//     const radians = stars.map(
//       (star) => (star.ra * Math.PI) / 180
//     );

//     // Circular average handles RA wrapping around 0°/360°.
//     const centerRa = Math.atan2(
//       radians.reduce((sum, angle) => sum + Math.sin(angle), 0),
//       radians.reduce((sum, angle) => sum + Math.cos(angle), 0)
//     );

//     return new Map(
//       stars.map((star) => [
//         star.hipId,
//         getPosition(star, centerRa),
//       ])
//     );
//   }, [stars]);

//   const seenSet = useMemo(
//     () => new Set(seenStars),
//     [seenStars]
//   );

//   const highlightedSet = useMemo(
//     () => new Set(highlightedStars),
//     [highlightedStars]
//   );

//   const visitedConnections = useMemo(() => {
//     const starMap = new Map(
//       stars.map((star) => [star.hipId, star])
//     );

//     return new Set(
//       lines
//         .filter(([a, b]) => {
//           const starA = starMap.get(a);
//           const starB = starMap.get(b);

//           return (
//             starA &&
//             starB &&
//             seenSet.has(starA.name) &&
//             seenSet.has(starB.name)
//           );
//         })
//         .map(([a, b]) => `${a}-${b}`)
//     );
//   }, [lines, stars, seenSet]);

//   return (
//     <div className="w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
//       <Canvas
//         camera={{
//           position: [0, 0, 19],
//           fov: 50,
//           near: 0.1,
//           far: 200,
//         }}
//         dpr={[1, 2]}
//         gl={{ antialias: true }}
//         style={{
//           height: "600px",
//           width: "100%",
//           cursor: "grab",
//         }}
//       >
//         <color attach="background" args={["#020617"]} />

//         <ambientLight intensity={0.7} />
//         <pointLight position={[10, 10, 10]} intensity={2} />

//         {/* Background star field */}
//         <BackgroundStars
//           radius={80}
//           depth={50}
//           count={1800}
//           factor={4}
//           saturation={0}
//           fade
//           speed={0.5}
//         />

//         {/* Constellation connections */}
//         {lines.map(([a, b], index) => {
//           const start = positions.get(a);
//           const end = positions.get(b);

//           if (!start || !end) return null;

//           const visited =
//             visitedConnections.has(`${a}-${b}`) ||
//             visitedConnections.has(`${b}-${a}`);

//           return (
//             <Line
//               key={`${a}-${b}-${index}`}
//               points={[start, end]}
//               color={visited ? "#fbbf24" : "#64748b"}
//               lineWidth={visited ? 2 : 1.2}
//               transparent
//               opacity={visited ? 0.95 : 0.55}
//             />
//           );
//         })}

//         {/* Interactive stars */}
//         {stars.map((star) => {
//           const position = positions.get(star.hipId);

//           if (!position) return null;

//           return (
//             <StarPoint
//               key={star.hipId}
//               star={star}
//               position={position}
//               selected={selectedHipId === star.hipId}
//               seen={seenSet.has(star.name)}
//               bright={highlightedSet.has(star.name)}
//               onSelect={() => onSelect(star)}
//             />
//           );
//         })}

//         {/* Camera controls */}
//         <OrbitControls
//           makeDefault
//           enableRotate
//           enableZoom
//           enablePan
//           enableDamping
//           dampingFactor={0.06}
//           rotateSpeed={0.7}
//           zoomSpeed={0.8}
//           panSpeed={0.7}
//           minDistance={10}
//           maxDistance={35}
//         />
//       </Canvas>

//       {/* Controls guide */}
//       <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-slate-800 bg-slate-950 px-4 py-3 text-xs text-slate-400">
//         <span>🖱 Drag to rotate</span>
//         <span>🔍 Scroll to zoom</span>
//         <span>↔ Right-click to pan</span>
//         <span>⭐ Click a star to explore</span>
//       </div>

//       {/* Legend */}
//       <div className="flex flex-wrap justify-center gap-5 border-t border-slate-800 px-4 py-3 text-xs text-slate-400">
//         <span className="flex items-center gap-2">
//           <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
//           Selected
//         </span>

//         <span className="flex items-center gap-2">
//           <span className="h-2.5 w-2.5 rounded-full bg-lime-400" />
//           Visited
//         </span>

//         <span className="flex items-center gap-2">
//           <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
//           Bright stars
//         </span>

//         <span className="flex items-center gap-2">
//           <span className="h-2.5 w-2.5 rounded-full bg-white" />
//           Other stars
//         </span>
//       </div>
//     </div>
//   );
// }

"use client";

import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Line, Html } from "@react-three/drei";

export type Star = { hipId: number; name: string; ra: number; dec: number; magnitude: number };
type Position = [number, number, number];

interface Props {
  stars: Star[];
  lines: number[][];
  selectedHipId: number | null;
  seenStars: string[];
  highlightedStars: string[];
  onSelect: (star: Star) => void;
  onClear: () => void;   // new
}

const rad = Math.PI / 180;

// Turn the sky so the constellation faces us, move its middle to (0,0,0),
// then stretch it so every constellation fills the view.
function place(stars: Star[]) {
  let cx = 0, cy = 0, cz = 0;
  for (const s of stars) {
    cx += Math.cos(s.dec * rad) * Math.cos(s.ra * rad);
    cy += Math.cos(s.dec * rad) * Math.sin(s.ra * rad);
    cz += Math.sin(s.dec * rad);
  }
  const ra0 = Math.atan2(cy, cx);
  const dec0 = Math.atan2(cz, Math.hypot(cx, cy));

  const points = stars.map((s) => {
    const d = s.dec * rad;
    const a = s.ra * rad - ra0;
    const x = -Math.cos(d) * Math.sin(a);
    const y = Math.sin(d);
    const z = Math.cos(d) * Math.cos(a);
    // tilt so the middle declination points straight at the camera
    return [x, y * Math.cos(dec0) - z * Math.sin(dec0), y * Math.sin(dec0) + z * Math.cos(dec0)];
  });

  const middle = [0, 1, 2].map((i) => {
    const values = points.map((p) => p[i]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  });
  const reach = Math.max(...points.map((p) => Math.hypot(p[0] - middle[0], p[1] - middle[1]))) || 1;
  const scale = 4.5 / reach;

  return new Map<number, Position>(
    stars.map((s, i) => [s.hipId, points[i].map((v, j) => (v - middle[j]) * scale) as Position])
  );
}

export default function Constellation3D({
  stars, lines, selectedHipId, seenStars, highlightedStars, onSelect, onClear,
}: Props) {
  const positions = useMemo(() => place(stars), [stars]);
  const seen = new Set(seenStars);
  const bright = new Set(highlightedStars);

  // Colours come from globals.css.
  const theme = getComputedStyle(document.documentElement);
  const accent = theme.getPropertyValue("--color-accent").trim() || "#fbbf24";
  const white = theme.getPropertyValue("--color-star").trim() || "#ffffff";

  return (
    <Canvas key={stars[0]?.hipId} camera={{ position: [0, 0, 13], fov: 50 }} dpr={[1, 2]} onPointerMissed={onClear}>
      {lines.map(([a, b]) => {
        const from = positions.get(a);
        const to = positions.get(b);
        // A line lights up once both of its stars have been visited.
        const walked = stars.filter((x) => (x.hipId === a || x.hipId === b) && seen.has(x.name)).length === 2;
        return from && to ? (
          <Line key={`${a}-${b}`} points={[from, to]} color={walked ? accent : white}
            lineWidth={walked ? 2 : 1} transparent opacity={walked ? 0.9 : 0.35} />
        ) : null;
      })}

      {stars.map((star) => {
        const selected = star.hipId === selectedHipId;
        const lit = selected || seen.has(star.name);      // chosen or visited
        const shown = lit || bright.has(star.name);       // passes the brightness filter
        const color = lit ? accent : white;
        const size = Math.max(0.07, 0.2 - star.magnitude * 0.028);

        return (
          <group key={star.hipId} position={positions.get(star.hipId)}>
            <mesh onClick={(e) => { e.stopPropagation(); onSelect(star); }}>
              <sphereGeometry args={[size, 20, 20]} />
              <meshBasicMaterial color={color} transparent opacity={shown ? 1 : 0.12} />
            </mesh>
            {/* soft glow */}
            <mesh raycast={() => null}>
              <sphereGeometry args={[size * 2.2, 20, 20]} />
              <meshBasicMaterial color={color} transparent opacity={lit ? 0.25 : shown ? 0.1 : 0} depthWrite={false} />
            </mesh>
            {selected && (
              <Html position={[0, size * 3.5, 0]} center style={{ pointerEvents: "none" }}>
                <span className="whitespace-nowrap rounded-md border border-accent/40 bg-night px-2 py-1 text-xs text-accent">
                  {star.name}
                </span>
              </Html>
            )}
          </group>
        );
      })}

      <OrbitControls enablePan={false} enableDamping minDistance={5} maxDistance={24} />
    </Canvas>
  );
}