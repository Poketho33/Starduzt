'use client'

import React, { useState, useRef, useEffect } from "react";
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { trpc } from "@/trpc/client";

import ProfileSettings from "./ProfileSettings";
import ProfileData from "./ProfileData";

const TABS = ["profile", "data"] as const;
type TabKey = (typeof TABS)[number];

const isTabKey = (v: string | null): v is TabKey =>
    TABS.includes(v as TabKey);


export default function SettingsPage() { 
    const { data, isPending } = trpc.user.getSettings.useQuery();

    const pathname = usePathname();
    const searchParams = useSearchParams();

    const tabParam = searchParams.get("tab");
    const activeTab: TabKey = isTabKey(tabParam) ? tabParam : "profile";

    const setActiveTab = (tab: TabKey) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", tab);
        window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
    };

    // tab animation
    const [hoverTab, setHoverTab] = useState<TabKey | null>(null);
    const [underlineStyle, setUnderlineStyle] = useState<React.CSSProperties>({});

    const tabRefs: Record<TabKey, React.RefObject<HTMLButtonElement | null>> = {
        profile: useRef<HTMLButtonElement>(null),
        data: useRef<HTMLButtonElement>(null),
    };

    useEffect(() => {
        const tabToUse = hoverTab || activeTab;  // prefer hoverTab if hovering
        const currentRef = tabRefs[tabToUse].current;
        if (currentRef) {
            setUnderlineStyle({
                width: currentRef.offsetWidth,
                left: currentRef.offsetLeft,
            });
        }
    }, [activeTab, hoverTab]);

    if(isPending) return (
        <div className='flex flex-col space-y-4 items-center justify-center xl:items-start pt-4 xl:pt-20'>                
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-600 border-t-transparent" />
        </div>
    )

    if(!data?.userProfile) notFound();

    return (
        <div className="relative">         
            {/* Profile settings */}
            <div className="flex justify-start gap-4 mt-4 mb-12 pb-2">
                {TABS.map((key) => (
                    <button
                        key={key}
                        ref={tabRefs[key]}
                        onClick={() => setActiveTab(key)}
                        onMouseEnter={() => setHoverTab(key)}
                        onMouseLeave={() => setHoverTab(null)}
                        className={`pb-2 px-3 font-bold ${
                            activeTab === key ? "text-foreground" : "text-gray-400"
                        }`}
                    >
                        {key.replace(/_/g, " ")}
                    </button>
                ))}
            </div>

            <span
                className="absolute h-[2px] transition-all duration-300 -mt-12 bg-secondary"
                style={{
                    width: underlineStyle.width,
                    left: underlineStyle.left,
                }}
            />

            {activeTab === "profile" && 
                <ProfileSettings profile={data.userProfile} />
            }

            {activeTab === "data" &&
                <ProfileData />
            }
        </div>
    )
}