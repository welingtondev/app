"use client";

import { AtennavChat } from "@/components/AtennavChat";
import { useSearchParams } from "next/navigation";

export default function ChatPage() {
    const searchParams = useSearchParams();
    const battery = parseInt(searchParams.get("battery") || "3");

    return (
        <div className="h-[calc(100vh-140px)] max-w-6xl mx-auto w-full">
            <AtennavChat batteryLevel={battery} planType="free" />
        </div>
    );
}
