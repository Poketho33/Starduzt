import 'server-only'

import { HydrateClient, trpc } from '@/trpc/server';
import { getValidPage, getValidOrder, getValidSelectValues } from '@/lib/types/movieSorting';

import ClientSide from './clientSide';

type paramsType = {
    params: Promise<{ username: string }>;
    searchParams: Promise<{ 
        order?: string,
        select?: string, 
        page?: string,
    }>;
};

export default async function UserMoviesPage({ params, searchParams, }: paramsType ) {
    const { username } = await params;
    const name = decodeURIComponent(username);
    const { order, select, page } = await searchParams;

    // valid values have default on parse issues
    const validPage = getValidPage(page);
    const validOrder = getValidOrder(order);
    const validSelect = getValidSelectValues(select);


    await trpc.user.getUserProfileMovies.prefetch({ username: name, page: validPage, select: validSelect, order: validOrder });
    
    return (
        <HydrateClient>
            <div className='flex flex-col space-y-8 items-center xl:items-start pt-4 xl:pt-0'>
                <ClientSide username={name} />
            </div>
        </HydrateClient>
    )
}