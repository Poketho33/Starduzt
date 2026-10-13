import 'server-only'

import { HydrateClient, trpc } from '@/trpc/server';

import ClientSide from './clientSide';

type paramsType = Promise<{ username: string }>;

export default async function UserWatchlistPage({
    params,
}: {
    params: paramsType;
}) {
    const { username } = await params;
    const name = decodeURIComponent(username);

    await trpc.user.getUserProfileWatchlist.prefetch({ username: name });
    
    return (
        <HydrateClient>
            <div className='flex flex-col space-y-8 items-center xl:items-start pt-4 xl:pt-0'>
                <ClientSide username={name} />
            </div>
        </HydrateClient>
    )
}