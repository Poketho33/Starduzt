import 'server-only'

import { HydrateClient, trpc } from '@/trpc/server';

import ClientSide from "./ClientSide";
import { connection } from 'next/server';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

type Props = {
    params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props, ): Promise<Metadata> {
    const { username } = await params;
    const name = decodeURIComponent(username);

    const { userProfile } = await trpc.user.getUserProfile({ username: name });

    if(!userProfile?.username) notFound();

    const profileName = userProfile.username;
    const description = userProfile.bio?.trim().slice(0, 155) || `Find out which movies ${profileName} loves, likes, or wishes to watch in the future.`;
    const canonicalPath = `/users/${encodeURIComponent(profileName)}`;

    return {
        title: profileName,
        description: description,
        alternates: { canonical: canonicalPath },
        openGraph: {
            type: "profile",
            siteName: "Starduzt",
            title: profileName,
            description,
            url: canonicalPath,
            images: userProfile.image
                ? [{ url: userProfile.image, alt: `${userProfile.username}'s avatar` }]
                : undefined,
        }
    };
}

export default async function UserPage({ params, }: Props) {
    // for now await connection is fine, but is not the most performant, should look into better caching
    await connection();

    const { username } = await params;
    const name = decodeURIComponent(username);

    await trpc.user.getUserProfile.prefetch({ username: name });
    
    return (
        <HydrateClient>
            <ClientSide username={name} />
        </HydrateClient>
    )
}