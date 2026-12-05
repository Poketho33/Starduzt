'use client'

import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function EditButton({ userId }: { userId: string }) {
    const { data: session } = authClient.useSession();

    if (session?.user?.id !== userId) return null;

    return (
        <Link href="/settings" className="block text-center hover:bg-gray-700 transition-colors duration-150 border-2 border-gray-600 mt-6 w-full py-2 rounded-xl text-sm max-w-70">
            Edit profile
        </Link>
    );
}