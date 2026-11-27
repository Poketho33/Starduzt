import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { connection } from "next/server";

export default async function Me() {
    await connection();
    const { data } = await auth.getSession();
    if (!data?.user?.name) redirect("/login");

    redirect(`/users/${encodeURIComponent(data.user.name)}`);
}