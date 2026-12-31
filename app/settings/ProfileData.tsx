"use client"

// import { authClient } from "@/lib/auth/client";
// import { trpc } from "@/trpc/client";
import { useRouter } from "next/navigation";
import ImportData from "./ImportData";

export default function ProfileData(){
    const router = useRouter();

    // neon auth does not seem to allow deletion yet?
    // const TRPC_DELETE_ACCOUNT = trpc.settings.deleteUser.useMutation({
    //     onSuccess: async () => {
    //         // const { error } = await authClient.deleteUser();
    //         router.push("/");
    //         router.refresh();
    //     },
    // });

    return (
        <div className="flex flex-col gap-10">
            <ImportData />
            
            <p className="">Not yet working, coming soon...</p>
            <div className="flex gap-4">
                <button className="bg-gray-600 font-bold p-2 rounded-md max-w-40">Import data</button>
                <button className="bg-gray-600 font-bold p-2 rounded-md max-w-40">Export data</button>
            </div>

            <button
                className="bg-red-800 font-bold p-2 rounded-md max-w-40 disabled:opacity-50"
                // disabled={TRPC_DELETE_ACCOUNT.isPending}
                // onClick={() => {
                //     if (confirm("Delete your account permanently?")) {
                //         TRPC_DELETE_ACCOUNT.mutate();
                //     }
                // }}
            >
                {/* {TRPC_DELETE_ACCOUNT.isPending ? "Deleting..." : "Delete account"} */}
                Delete account
            </button>
            {/* {TRPC_DELETE_ACCOUNT.error && <p className="text-red-500">{TRPC_DELETE_ACCOUNT.error.message}</p>} */}
        </div>
    )
}