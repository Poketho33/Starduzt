import 'server-only'

import { auth } from '@/lib/auth';
import { headers } from "next/headers";

import { slugifyUsername } from '@/lib/user/slugifyUsername';
import { redirect } from 'next/navigation'

type paramsType = Promise<{ slug: string }>;

export default async function UserPage({
    params,
}: {
    params: paramsType;
}) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session?.user?.name) redirect("/login");
    
    const { slug } = await params;

    const slugFromName = slugifyUsername(session.user.name);
    if (slug !== slugFromName) redirect("/user/" + slugFromName);

    
    return (
        <div className="">
            <p className="">{session?.user.name}</p>
            <p className="">{slugifyUsername("John Doe 22")}</p>
        </div>
    )
}