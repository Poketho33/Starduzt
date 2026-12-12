import 'server-only';

import { getMovie } from '../[slug]/page';
import { trpc } from "@/trpc/server";

import MovieTabs from '@/components/common/MovieTabs';

import CustomHero from './Hero';


export default async function MoviePage() {
    const id = 313369; // TMDBId
    const movieDetails = await getMovie(id);

    // promises
    const movieCreditsPromise = trpc.tmdb.getCredits({ query: id });
    const movieLogoPromise = trpc.tmdb.getLogo({ query: id });
    const movieVideosPromise = trpc.tmdb.getVideos({ query: id });
    
    let movieCollectionPromise = null;
    if (movieDetails.belongs_to_collection != null) {
        movieCollectionPromise = trpc.tmdb.getCollection({ 
            query: movieDetails.belongs_to_collection.id 
        });
    }

    return (
        <div className="relative">
            <CustomHero movie={movieDetails} />

            <MovieTabs movieDetails={movieDetails} 
                movieCreditsPromise={movieCreditsPromise} movieLogoPromise={movieLogoPromise} 
                movieVideosPromise={movieVideosPromise} movieCollectionPromise={movieCollectionPromise}
            />
        </div>
    );
}
