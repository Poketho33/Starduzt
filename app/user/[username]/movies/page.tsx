import 'server-only'

import { redirect } from 'next/navigation';
import { HydrateClient, trpc } from '@/trpc/server';
import { isOrderType, isUniqueSelectTypes, movieSortingOrderTypes, movieSortingSelectTypes, parseSelectValues } from '@/lib/types/movieSorting';

import ClientSide from './clientSide';

type paramsType = {
    params: Promise<{ username: string }>;
    searchParams: Promise<{ 
        order?: string,
        select?: string, 
        page?: string,
    }>;
};

const isPageParam = (v: string) => /^[1-9]\d*$/.test(v);

function parsePageParam(v: string): number | null {
  const num = Number(v);
  return Number.isSafeInteger(num) ? num : null;
}

export default async function UserMoviesPage({
    params,
    searchParams,
}: paramsType ) {
    const { username } = await params;
    const name = decodeURIComponent(username);
    const { order, select, page } = await searchParams;

    // default to 1
    let validPage = 0;
    if(page === undefined || !isPageParam(page)) { validPage = 1 }
    else { 
        const parsedPage = parsePageParam(page);
        validPage = parsedPage ? parsedPage : 1;
    };

    // default to seenAt_desc
    let validOrder: movieSortingOrderTypes = "seenAt_desc";
    if(order !== undefined && isOrderType(order)) { validOrder = order };

    // default to seen
    let validSelect: movieSortingSelectTypes[] = ["seen"];
    if(select !== undefined){
        const parsedSelect = parseSelectValues(select);
        if(parsedSelect.length !== 0 && isUniqueSelectTypes(parsedSelect)) { validSelect = parsedSelect };
    }


    // const validSelect: movieSortingSelectTypes[] = select !== undefined ? parsedSelect : [];

    await trpc.user.getUserProfileMovies.prefetch({ username: name, page: validPage, select: validSelect, order: validOrder });
    
    return (
        <HydrateClient>
            <div className='flex flex-col space-y-8 items-center xl:items-start pt-4 xl:pt-0'>
                <ClientSide username={name} 
                    initialOrder={validOrder} initialSelect={validSelect} initialPage={validPage} 
                />
            </div>
        </HydrateClient>
    )
}