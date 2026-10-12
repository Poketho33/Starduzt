'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function EditButton({ userId }: { userId: string }) {
    const { data: session } = authClient.useSession();

    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted || session?.user?.id !== userId) return null;

    return (
        <Link href="/settings" className="block text-center bg-gray-700 mt-4 w-full py-2 rounded-xl text-sm max-w-[250px]">
            Edit profile
        </Link>
    );
}