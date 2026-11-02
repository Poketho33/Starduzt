import 'server-only'

import { redirect } from 'next/navigation';
import { HydrateClient, trpc } from '@/trpc/server';
import { isOrderType, isSelectType } from '@/lib/types/movieSorting';

import ClientSide from './clientSide';

type paramsType = {
    params: Promise<{ username: string }>;
    searchParams: Promise<{ 
        order?: string,
        select?: string, 
    }>;
};

export default async function UserMoviesPage({
    params,
    searchParams,
}: paramsType ) {
    const { username } = await params;
    const name = decodeURIComponent(username);
    const { order, select } = await searchParams;

    if (
        (order !== undefined && !isOrderType(order)) ||
        (select !== undefined && !isSelectType(select))
    ) {
        redirect(`/user/${username}/movies`);
    }

    await trpc.user.getUserProfileMovies.prefetch({ username: name });
    
    return (
        <HydrateClient>
            <div className='flex flex-col space-y-8 items-center xl:items-start pt-4 xl:pt-0'>
                <ClientSide username={name} />
            </div>
        </HydrateClient>
    )
}