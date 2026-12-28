import 'server-only';

import { getMovie } from '../[slug]/page';

import { Limelight } from 'next/font/google';

import CustomMovieTabs from './MovieTabs';
import CustomHero from './Hero';
import Starfield from './StarField';


const limelight = Limelight({
    variable: "--font-limelight",
    subsets: ["latin"],
    weight: ["400"]
});

export default async function MoviePage() {
    const id = 313369; // TMDBId
    const movieDetails = await getMovie(id);

    return (
        <div className={`relative ${limelight.variable}`}>
            <Starfield count={50} />
        
            <CustomHero movie={movieDetails} />

            <CustomMovieTabs movieDetails={movieDetails} />

        </div>
    );
}
