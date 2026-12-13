import 'server-only';

import { getMovie } from '../[slug]/page';
import { trpc } from "@/trpc/server";

import { Limelight } from 'next/font/google';

import CustomMovieTabs from './MovieTabs';
import CustomHero from './Hero';
import Starfield from './StarField';
import MadeBy from './MadeBy';


const limelight = Limelight({
    variable: "--font-limelight",
    subsets: ["latin"],
    weight: ["400"]
});

export default async function MoviePage() {
    const id = 313369; // TMDBId
    const movieDetails = await getMovie(id);

    // promises
    const movieCreditsPromise = trpc.tmdb.getCredits({ query: id });
    const movieVideosPromise = trpc.tmdb.getVideos({ query: id });

    return (
        <div className={`relative ${limelight.variable}`}>
            <Starfield count={50} />
        

            <CustomHero movie={movieDetails} />

            <CustomMovieTabs movieDetails={movieDetails} 
                movieCreditsPromise={movieCreditsPromise}
                movieVideosPromise={movieVideosPromise}
            />

            <MadeBy />
        </div>
    );
}
