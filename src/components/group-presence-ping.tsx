"use client";

import { useEffect } from "react";
import { markGroupPresence } from "@/actions";

export function GroupPresencePing({ groupIds }: { groupIds: string[] }) {
  useEffect(() => {
    if (groupIds.length === 0) return;

    void markGroupPresence(groupIds);
  }, [groupIds]);

  return null;
}
