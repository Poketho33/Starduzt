import 'server-only'

import { HydrateClient, getQueryClient, trpc } from '@/trpc/server';
import { connection } from 'next/server';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProfile } from './getProfile';

import ClientSide from "./ClientSide";

type Props = {
    params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props, ): Promise<Metadata> {
    const { username } = await params;
    const name = decodeURIComponent(username);

    const { userProfile } = await getProfile(name);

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

    const profile = await getProfile(name);

    if (!profile.userProfile) notFound();

    const queryClient = getQueryClient();
    queryClient.setQueryData(
        trpc.user.getUserProfile.queryKey({ username: profile.userProfile.username }),
        profile,
    );
    
    return (
        <HydrateClient>
            <ClientSide username={name} />
        </HydrateClient>
    )
}