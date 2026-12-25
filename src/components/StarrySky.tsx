// "use client";

// import { useEffect, useRef } from "react";

// const random = (min: number, max: number) => min + Math.random() * (max - min);

// export default function StarrySky() {
//   const ref = useRef<HTMLCanvasElement>(null);

//   useEffect(() => {
//     const canvas = ref.current;
//     const ctx = canvas?.getContext("2d");
//     if (!canvas || !ctx) return;

//     const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//     let stars: { x: number; y: number; r: number; speed: number; phase: number }[] = [];
//     let meteors: { x: number; y: number; vx: number; vy: number; age: number }[] = [];
//     let nextMeteor = performance.now() + 1000;
//     let last = performance.now();
//     let frame = 0;

//     function resize() {
//       const scale = window.devicePixelRatio || 1;
//       canvas!.width = window.innerWidth * scale;
//       canvas!.height = window.innerHeight * scale;
//       ctx!.setTransform(scale, 0, 0, scale, 0, 0);
//       const amount = Math.floor((window.innerWidth * window.innerHeight) / 5000);
//       stars = Array.from({ length: amount }, () => ({
//         x: random(0, window.innerWidth),
//         y: random(0, window.innerHeight),
//         r: random(0.4, 1.4),
//         speed: Math.random() < 0.3 ? random(1.5, 4) : 0, // only some twinkle
//         phase: random(0, Math.PI * 2),
//       }));
//     }

//     function draw(now: number) {
//       const seconds = Math.min((now - last) / 1000, 0.05);
//       last = now;
//       ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);

//       for (const s of stars) {
//         ctx!.globalAlpha = s.speed ? 0.55 + 0.45 * Math.sin((now / 1000) * s.speed + s.phase) : 0.7;
//         ctx!.fillStyle = "#fff";
//         ctx!.beginPath();
//         ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2);
//         ctx!.fill();
//       }
//       ctx!.globalAlpha = 1;

//       if (still) return; // no animation if the user asked for less motion

//       // A new meteor every 1 to 3 seconds, at a random place.
//       if (now >= nextMeteor) {
//         const direction = Math.random() < 0.5 ? -1 : 1;
//         meteors.push({
//           x: random(0, window.innerWidth),
//           y: random(0, window.innerHeight * 0.6),
//           vx: direction * random(350, 600),
//           vy: random(180, 320),
//           age: 0,
//         });
//         nextMeteor = now + random(1000, 3000);
//       }

//       for (const m of meteors) {
//         m.age += seconds;
//         m.x += m.vx * seconds;
//         m.y += m.vy * seconds;
//         const tailX = m.x - m.vx * 0.18;
//         const tailY = m.y - m.vy * 0.18;
//         const fade = Math.max(0, Math.sin(Math.PI * m.age)); // fades in, then out
//         const glow = ctx!.createLinearGradient(m.x, m.y, tailX, tailY);
//         glow.addColorStop(0, `rgba(255,255,255,${fade})`);
//         glow.addColorStop(1, "rgba(255,255,255,0)");
//         ctx!.strokeStyle = glow;
//         ctx!.lineWidth = 2;
//         ctx!.beginPath();
//         ctx!.moveTo(m.x, m.y);
//         ctx!.lineTo(tailX, tailY);
//         ctx!.stroke();
//       }
//       meteors = meteors.filter((m) => m.age < 1);

//       frame = requestAnimationFrame(draw);
//     }

//     function handleResize() {
//       resize();
//       if (still) draw(performance.now());
//     }

//     resize();
//     frame = requestAnimationFrame(draw);
//     window.addEventListener("resize", handleResize);
//     return () => {
//       cancelAnimationFrame(frame);
//       window.removeEventListener("resize", handleResize);
//     };
//   }, []);

//   return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" />;
// }

"use client";

import { useEffect, useRef } from "react";

const random = (min: number, max: number) => min + Math.random() * (max - min);

export default function StarrySky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stars: { x: number; y: number; r: number; speed: number; phase: number }[] = [];
    let meteors: { x: number; y: number; vx: number; vy: number; age: number }[] = [];
    let nextMeteor = performance.now() + 1000;
    let last = performance.now();
    let frame = 0;

    // Read the star colour from globals.css.
    const color = getComputedStyle(document.documentElement).getPropertyValue("--color-star").trim();

    function resize() {
      const scale = window.devicePixelRatio || 1;
      canvas!.width = window.innerWidth * scale;
      canvas!.height = window.innerHeight * scale;
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      const amount = Math.floor((window.innerWidth * window.innerHeight) / 5000);
      stars = Array.from({ length: amount }, () => ({
        x: random(0, window.innerWidth),
        y: random(0, window.innerHeight),
        r: random(0.4, 1.4),
        speed: Math.random() < 0.3 ? random(1.5, 4) : 0, // only some twinkle
        phase: random(0, Math.PI * 2),
      }));
    }

    function draw(now: number) {
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (const s of stars) {
        ctx!.globalAlpha = s.speed ? 0.55 + 0.45 * Math.sin((now / 1000) * s.speed + s.phase) : 0.7;
        ctx!.fillStyle = color;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;

      if (still) return; // no animation if the user asked for less motion

      // A new meteor every 1 to 3 seconds, at a random place.
      if (now >= nextMeteor) {
        const direction = Math.random() < 0.5 ? -1 : 1;
        meteors.push({
          x: random(0, window.innerWidth),
          y: random(0, window.innerHeight * 0.6),
          vx: direction * random(350, 600),
          vy: random(180, 320),
          age: 0,
        });
        nextMeteor = now + random(1000, 3000);
      }

      for (const m of meteors) {
        m.age += seconds;
        m.x += m.vx * seconds;
        m.y += m.vy * seconds;
        const tailX = m.x - m.vx * 0.18;
        const tailY = m.y - m.vy * 0.18;
        const fade = Math.max(0, Math.sin(Math.PI * m.age)); // fades in, then out
        const glow = ctx!.createLinearGradient(m.x, m.y, tailX, tailY);
        glow.addColorStop(0, color);
        glow.addColorStop(1, "transparent");
        ctx!.globalAlpha = fade;
        ctx!.strokeStyle = glow;
        ctx!.lineWidth = 2;
        ctx!.beginPath();
        ctx!.moveTo(m.x, m.y);
        ctx!.lineTo(tailX, tailY);
        ctx!.stroke();
        ctx!.globalAlpha = 1;
      }
      meteors = meteors.filter((m) => m.age < 1);

      frame = requestAnimationFrame(draw);
    }

    function handleResize() {
      resize();
      if (still) draw(performance.now());
    }

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", handleResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" />;
}