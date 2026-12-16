import 'server-only'

import { HydrateClient, trpc } from '@/trpc/server';

import ClientSide from "./ClientSide";
import { connection } from 'next/server';

type Props = {
    params: Promise<{ username: string }>;
}

export default async function UserPage({ params, }: Props) {
    // for now await connection is fine, but is not the most performant, should look into better caching
    await connection();

    const { username } = await params;
    const name = decodeURIComponent(username);

    await trpc.user.getUserProfile.prefetch({ username: name });
    
    return (
        <HydrateClient>
            <ClientSide username={username} />
        </HydrateClient>
    )
}