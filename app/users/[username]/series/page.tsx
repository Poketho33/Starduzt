import 'server-only'

import { getQueryClient, HydrateClient, trpc } from '@/trpc/server';
import { noop } from '@tanstack/react-query';
import { getValidPage, getValidOrder, getValidSelectValues } from '@/lib/types/movieSorting';
import type { Metadata } from 'next';

import ClientSide from './clientSide';
import { connection } from 'next/server';

type Props = {
    params: Promise<{ username: string }>;
    searchParams: Promise<{ 
        order?: string,
        select?: string, 
        page?: string,
    }>;
};

export const metadata: Metadata = {
    title: "Series",
    description: "Filter this users series for favorites, likes and more.",
}

export default async function UserMoviesPage({ params, searchParams, }: Props ) {
    await connection();

    const queryClient = getQueryClient();

    const { username } = await params;
    const name = decodeURIComponent(username);
    const { order, select, page } = await searchParams;

    // valid values have default on parse issues
    const validPage = getValidPage(page);
    const validOrder = getValidOrder(order);
    const validSelect = getValidSelectValues(select);


    void queryClient
        .query(trpc.user.getUserProfileSeries.queryOptions({ username: name, page: validPage, select: validSelect, order: validOrder }))
        .catch(noop);
    
    return (
        <HydrateClient>
            <div className='flex-1 min-w-0 w-full flex flex-col space-y-8 pt-4 xl:pt-0'>
                <ClientSide username={name} />
            </div>
        </HydrateClient>
    )
}