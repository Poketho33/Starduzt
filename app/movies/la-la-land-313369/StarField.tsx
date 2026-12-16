"use client";

import { useMemo } from "react";

type Star = {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
};

export default function Starfield({ count = 90 }: { count?: number }) {
  const stars = useMemo<Star[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const seed1 = Math.sin(i * 12);
      const seed2 = Math.sin(i * 120);
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);

      return {
        id: i,
        x: r1 * 100,
        y: r2 * 100,
        size: r1 > 0.85 ? 3 : r1 > 0.45 ? 2 : 1.5,
        opacity: 0.35 + r1 * 0.65,
        duration: 1 + r2 * 4.5,
        delay: -(r2 * 5),
      };
    });
  }, [count]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
    >

      {stars.map((star) => (
        <span
          key={star.id}
          style={
            {
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDuration: `${star.duration}s`,
              animationDelay: `${star.delay}s`
            } as React.CSSProperties
          }
          className="absolute rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.75)] animate-[pulse_linear_infinite]"
        />
      ))}
    </div>
  );
}