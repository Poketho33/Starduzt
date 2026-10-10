"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";

export default function ClientSide() {
  const [isLoading, setIsLoading] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  const handleGitHubSignIn = async () => {
    setIsLoading(0);
    setError(null);

    const { error } = await authClient.signIn.social({ provider: "github", callbackURL: '/settings', });
    if (error) {
        setError(error.message ?? "Github sign-in failed");
        setIsLoading(-1);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(1);
    setError(null);

    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: '/settings', });
    if (error) {
        setError(error.message ?? "Google sign-in failed");
        setIsLoading(-1);
    }
  };

  return (
    <div className="pt-[200px] flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full space-y-8 text-center">
        <h2 className="text-2xl font-extrabold text-foreground">
          Sign in to Starduzt
        </h2>

        {error && <p className="text-red-500">{error}</p>}

        <div className="flex flex-col gap-2">
            <button
                onClick={handleGoogleSignIn}
                disabled={isLoading !== -1}
                className="w-full flex justify-center py-2 border border-gray-500 text-sm font-semibold rounded-md bg-gray-700 hover:bg-gray-900 disabled:opacity-50 focus:outline-none transition-bg duration-300"
                >
                {isLoading === 1 ? "Signing in..." : "Sign in with Google"}
            </button>

            <button
                onClick={handleGitHubSignIn}
                disabled={isLoading !== -1}
                className="w-full flex justify-center py-2 border border-gray-500 text-sm font-semibold rounded-md bg-gray-700 hover:bg-gray-900 disabled:opacity-50 focus:outline-none transition-bg duration-300"
                >
                {isLoading === 0 ? "Signing in..." : "Sign in with GitHub"}
            </button>
        </div>

        <div className="flex flex-col gap-2">
            <p className="text-xs text-gray-500 text-start">*This will automatically create a new account if you are not registered yet</p>
            <p className="text-xs text-gray-500 text-start">**If you use a different sign in option with the same email, this will not create a new account</p>
        </div>
      </div>
    </div>
  );
}