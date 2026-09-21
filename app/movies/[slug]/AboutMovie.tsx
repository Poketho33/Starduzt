import Image from 'next/image';
import type { MovieById } from "./page";
import Trailers from './Trailers';
import Awards from './Awards';
import Collection from './Collection';

import type { TabKey } from './MovieTabs';

type MovieTabsProps = {
    setActiveTab: React.Dispatch<React.SetStateAction<TabKey>>;
    movie: MovieById;
};


export default function MovieTabs({ setActiveTab, movie }: MovieTabsProps) {
    // check for english logo if available
    const logo =
        movie.images?.logos?.find(l => l.iso_639_1 === 'en') ??
        movie.images?.logos?.[0] ??
        null;

    const crew = movie.credits?.crew ?? [];
    const cast = movie.credits?.cast ?? [];

    const director = crew.find(p => p.job === "Director");

    const writers = crew
        .filter(p =>
            ["Writer", "Screenplay", "Story"].includes(p.job)
        )
        .slice(0, 2);

    const producer = crew.find(p => p.job === "Producer");

    // Collect people
    const people = [
        director && { name: director.name, role: "Director" },
        ...writers.map(w => ({ name: w.name, role: "Writer" })),
        producer && { name: producer.name, role: "Producer" },
    ].filter(Boolean) as { name: string; role: string }[];

    // Group by name
    const groupedPeople = Object.values(
        people.reduce<Record<string, { name: string; roles: string[] }>>(
            (acc, person) => {
                if (!acc[person.name]) {
                    acc[person.name] = { name: person.name, roles: [person.role] };
                } else if (!acc[person.name].roles.includes(person.role)) {
                    acc[person.name].roles.push(person.role);
                }
                return acc;
            },
            {}
        )
    );

    const keyPeople = groupedPeople.slice(0, 6).map(p => ({
        name: p.name,
        role: p.roles.join(", "),
      }));

    return (
        <>
            <div className="relative w-full p-8 min-h-[450px] flex justify-center mt-8">
                {movie.poster_path ? (
                    <Image
                        src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                        alt={`${movie.title} poster`}
                        width={300}
                        height={130}
                        className='absolute bottom-0 left-0'
                    />
                ) : (
                    <div className="w-[300px] h-full flex items-center justify-center text-gray-400 text-xs select-none absolute top-0 left-0">
                        No Image
                    </div>
                )}

                <div className="max-w-[600px] px-5 space-y-12">
                    {movie.overview ? (
                        <p className=''>{movie.overview}</p>
                    ) : (
                        <p className=''>No description for this movie</p>
                    )}

                    {movie.credits && (
                        <div className="space-y-6">
                            <div className="space-x-2 flex flex-wrap">
                                {keyPeople.slice(0, 3).map((person, index) => (
                                    <div key={index} className="inline-block px-4">
                                        <p className="inline-block pr-2">{person.name}</p>
                                        <div className="h-[2px] bg-secondary w-full"></div>
                                        <p className="text-sm opacity-50 pr-2">{person.role}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="space-x-2 flex flex-wrap">
                                {keyPeople.slice(3, 6).map((person, index) => (
                                    <div key={index} className="inline-block px-4">
                                        <p className="inline-block pr-2">{person.name}</p>
                                        <div className="h-[2px] bg-secondary w-full"></div>
                                        <p className="text-sm opacity-50 pr-2">{person.role}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {logo && (
                    <Image
                        src={`https://image.tmdb.org/t/p/original${logo.file_path}`}
                        alt={`${movie.title} logo`}
                        width={350}
                        height={100}
                        className="absolute right-[30px] bottom-[30px]"
                    />
                )}
            </div>
            <div className="min-h-[200px]" style={{ backgroundColor: movie.colors.vibrant }}>
                <Trailers movie={movie} />
            </div>

            {/* Main Cast */}
            <div className="py-8 flex flex-col items-center gap-y-4 relative">
                <h2 className="text-2xl font-semibold">Main Cast</h2>
                <div className="flex flex-row gap-x-10 pb-10">
                    {movie.credits?.cast
                        .slice(0, 5)
                        .map(c => (
                            <div key={c.credit_id} className='flex items-center flex-col'>
                                <div className="w-[125px] h-[125px] overflow-hidden rounded-full inset-0 flex items-center justify-center">
                                    {c.profile_path ? (
                                        <Image
                                            src={`https://image.tmdb.org/t/p/w200${c.profile_path}`}
                                            alt={c.name}
                                            height={125}
                                            width={125}
                                            style={{ objectFit: "cover" }}
                                            className='pt-4 mb-2'
                                            priority
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gray-600 text-black text-xs select-none">
                                            No Image
                                        </div>
                                    )}
                                </div>
                                <div className="">
                                    <p className="font-semibold">{c.name}</p>
                                    <p className="text-[0.9rem] text-gray-400">{c.character}</p>
                                </div>
                            </div>
                        ))}
                </div>
                <p onClick={() => setActiveTab("credits")} className="absolute bottom-4 right-[100px] border-b-2 cursor-pointer">Full Cast & Crew</p>
            </div>

            <Awards movieId={movie.id} />
            <Collection movie={movie} />
        </>
    )
}