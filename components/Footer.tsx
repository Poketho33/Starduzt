import Link from "next/link";

// Maybe run the random function once and then keep the numbers instead of recalculating for each visitor?
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = (() => {
  const rand = mulberry32(64210);
  return Array.from({ length: 40 }, (_, i) => {
    return {
      x: +(25 + rand() * 1400).toFixed(1),
      y: +(100 + rand() * (600 - 50)).toFixed(1),
      r: +(2 + rand() * 2.5).toFixed(1),
      scale: +(1 + rand() * 0.6).toFixed(2),
      opacity: +(0.35 + rand() * 0.5).toFixed(2),
      delay: +(-rand() * 4).toFixed(2),
      duration: +(5 + rand() * 4).toFixed(2),
      sparkle: i % 5 === 0,
    };
  });
})();

export default function Footer() {
  return (
    <div className="min-h-[300px] bg-background relative overflow-hidden p-12 md:px-24 border-t-2">

        <div className="relative z-10 flex flex-row space-x-12">
            <div className="max-w-[400px] space-y-6">
                <h1 className="font-bold text-4xl text-transparent"
                    style={{
                        background: "linear-gradient(162deg,rgba(255, 255, 255, 1) 25%, var(--secondary) 85%)",
                        backgroundClip: "text",
                    }} 
                >Starduzt</h1>
                <p className="text-sm">An open-source online platform for cinema-lovers. Share your favorite movies, find where to watch them and more.</p>
            </div>
            <div className="flex flex-row gap-10">
                <div className="w-[200px] font-bold space-y-2 px-8">
                    <h2 className="text-secondary">Get started</h2>
                    <Link href="/" className="block">Home</Link>
                </div>

                <div className="w-[200px] font-bold space-y-2 px-8">
                    <h2 className="text-secondary">Develop</h2>
                    <Link href="/" className="block">Github</Link>
                </div>

                <div className="w-[200px] font-bold space-y-2 px-8">
                    <h2 className="text-secondary">More</h2>
                    <Link href="/" className="block">Terms of use</Link>
                    <Link href="/" className="block">Privacy policy</Link>
                </div>
            </div>
        </div>

        {/* Stars */}
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1440 320"
            preserveAspectRatio="xMidYMax slice"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
        >
            <g className="fill-foreground">
                {STARS.map((s, i) => {
                    const style = {
                        animationDelay: `${s.delay}s`,
                        animationDuration: `${s.duration}s`,
                    } as React.CSSProperties;

                    return s.sparkle ? (
                        <path
                            key={i}
                            d="M0,-8 Q1,-1 8,0 Q1,1 0,8 Q-1,1 -8,0 Q-1,-1 0,-8Z"
                            transform={`translate(${s.x} ${s.y}) scale(${s.scale})`}
                            fillOpacity={s.opacity}
                            className="animate-twinkle"
                            style={style}
                        />
                    ) : (
                        <circle key={i} cx={s.x} cy={s.y} r={s.r} fillOpacity={s.opacity} className="animate-twinkle" style={style} />
                    );
                })}
            </g>

        </svg>

        {/* Maybe add privacy policy and terms of use here instead */}
        <p className="absolute bottom-2 left-0 z-10 w-full text-center text-sm">
            © All Rights Reserved | 2026
        </p>
    </div>
  );
}