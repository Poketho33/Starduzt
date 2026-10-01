"use client";

function starburstPoints(
  points: number,
  outerRadius: number,
  innerRadius: number,
  cx = 50,
  cy = 50
) {
  const vertices = points * 2;

  return Array.from({ length: vertices }, (_, i) => {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / vertices;
    return `${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`;
  }).join(" ");
}

export function CornerCounter({
  count,
}: {
  count: number;
}) {
  let sides = Math.min(10, count + 2);
  sides = Math.max(3, sides);

  return (
    <svg viewBox="0 0 100 100" className="size-full">
      <polygon
        points={starburstPoints(sides, 46, 32)}
        strokeWidth={4}
        strokeLinejoin="round"
        className="transition-transform duration-300 origin-center stroke-foreground fill-secondary"
      />
    </svg>
  );
}