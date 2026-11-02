import Link from "next/link";

// Maybe run the random function once and then keep the numbers instead of recalculating for each visitor?
// function mulberry32(seed: number) {
//   let a = seed;
//   return () => {
//     a = (a + 0x6d2b79f5) | 0;
//     let t = Math.imul(a ^ (a >>> 15), 1 | a);
//     t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
//     return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
//   };
// }

// const STARS = (() => {
//   const rand = mulberry32(64210);
//   return Array.from({ length: 40 }, (_, i) => {
//     return {
//       x: +(25 + rand() * 1400).toFixed(1),
//       y: +(100 + rand() * (600 - 50)).toFixed(1),
//       r: +(2 + rand() * 2.5).toFixed(1),
//       scale: +(1 + rand() * 0.6).toFixed(2),
//       opacity: +(0.35 + rand() * 0.5).toFixed(2),
//       delay: +(-rand() * 4).toFixed(2),
//       duration: +(5 + rand() * 4).toFixed(2),
//       sparkle: i % 5 === 0,
//     };
//   });
// })();

export default function Footer() {

  return (
    <div className="min-h-[300px] bg-background relative overflow-hidden p-12 md:px-24 border-t-2">

        <div className="relative z-10 flex flex-row space-x-12">
            {/* <div className="max-w-[400px] space-y-6">
                <h1 className="font-bold text-4xl text-transparent bg-linear-162 from-foreground from-25% to-secondary to-85% bg-clip-text"
                >Starduzt</h1>
                <p className="text-sm">An open-source online platform for cinema-lovers. Share your favorite movies, find where to watch them and more.</p>
            </div> */}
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
        {/* <svg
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

        </svg> */}

        <div className="absolute right-12 bottom-12 flex flex-row items-end gap-10">
            <div className="space-y-1">
                <p className="text-xs text-gray-400">Movie data from</p>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 273.42 35.52"
                    className="h-4 w-auto"
                    role="img"
                    aria-label="TMDB"
                >
                <defs>
                    <linearGradient
                        id="tmdb-gradient"
                        x1="0"
                        y1="17.76"
                        x2="273.42"
                        y2="17.76"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop offset="0" stopColor="#90cea1" />
                        <stop offset="0.56" stopColor="#3cbec9" />
                        <stop offset="1" stopColor="#00b3e5" />
                    </linearGradient>
                </defs>
                <path
                    fill="url(#tmdb-gradient)"
                    d="M191.85,35.37h63.9A17.67,17.67,0,0,0,273.42,17.7h0A17.67,17.67,0,0,0,255.75,0h-63.9A17.67,17.67,0,0,0,174.18,17.7h0A17.67,17.67,0,0,0,191.85,35.37ZM10.1,35.42h7.8V6.92H28V0H0v6.9H10.1Zm28.1,0H46V8.25h.1L55.05,35.4h6L70.3,8.25h.1V35.4h7.8V0H66.45l-8.2,23.1h-.1L50,0H38.2ZM89.14.12h11.7a33.56,33.56,0,0,1,8.08,1,18.52,18.52,0,0,1,6.67,3.08,15.09,15.09,0,0,1,4.53,5.52,18.5,18.5,0,0,1,1.67,8.25,16.91,16.91,0,0,1-1.62,7.58,16.3,16.3,0,0,1-4.38,5.5,19.24,19.24,0,0,1-6.35,3.37,24.53,24.53,0,0,1-7.55,1.15H89.14Zm7.8,28.2h4a21.66,21.66,0,0,0,5-.55A10.58,10.58,0,0,0,110,26a8.73,8.73,0,0,0,2.68-3.35,11.9,11.9,0,0,0,1-5.08,9.87,9.87,0,0,0-1-4.52,9.17,9.17,0,0,0-2.63-3.18A11.61,11.61,0,0,0,106.22,8a17.06,17.06,0,0,0-4.68-.63h-4.6ZM133.09.12h13.2a32.87,32.87,0,0,1,4.63.33,12.66,12.66,0,0,1,4.17,1.3,7.94,7.94,0,0,1,3,2.72,8.34,8.34,0,0,1,1.15,4.65,7.48,7.48,0,0,1-1.67,5,9.13,9.13,0,0,1-4.43,2.82V17a10.28,10.28,0,0,1,3.18,1,8.51,8.51,0,0,1,2.45,1.85,7.79,7.79,0,0,1,1.57,2.62,9.16,9.16,0,0,1,.55,3.2,8.52,8.52,0,0,1-1.2,4.68,9.32,9.32,0,0,1-3.1,3A13.38,13.38,0,0,1,152.32,35a22.5,22.5,0,0,1-4.73.5h-14.5Zm7.8,14.15h5.65a7.65,7.65,0,0,0,1.78-.2,4.78,4.78,0,0,0,1.57-.65,3.43,3.43,0,0,0,1.13-1.2,3.63,3.63,0,0,0,.42-1.8A3.3,3.3,0,0,0,151,8.6a3.42,3.42,0,0,0-1.23-1.13A6.07,6.07,0,0,0,148,6.9a9.9,9.9,0,0,0-1.85-.18h-5.3Zm0,14.65h7a8.27,8.27,0,0,0,1.83-.2,4.67,4.67,0,0,0,1.67-.7,3.93,3.93,0,0,0,1.23-1.3,3.8,3.8,0,0,0,.47-1.95,3.16,3.16,0,0,0-.62-2,4,4,0,0,0-1.58-1.18,8.23,8.23,0,0,0-2-.55,15.12,15.12,0,0,0-2.05-.15h-5.9Z"
                />
                </svg>
            </div>

            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 30"
                className="pointer-events-none h-15 w-10 fill-foreground"
                aria-hidden="true"
            >   
                <defs>
                    <path
                        id="star"
                        d="M0,-8 Q1,-1 8,0 Q1,1 0,8 Q-1,1 -8,0 Q-1,-1 0,-8Z"
                    />
                </defs>

                <use href="#star" transform="translate(4 10) scale(0.5)"
                    className="animate-twinkle [animation-duration:5s] [animation-delay:1.5s]" />
                <use href="#star" transform="translate(14 14) scale(0.8)"
                    className="animate-twinkle [animation-duration:6s] [animation-delay:1s]" />
                <use href="#star" transform="translate(6 22) scale(0.4)"
                    className="animate-twinkle" />
                </svg>
        </div>

        {/* Maybe add privacy policy and terms of use here instead */}
        <p className="absolute bottom-2 left-0 z-10 w-full text-center text-sm">
            © All Rights Reserved | 2026
        </p>
    </div>
  );
}