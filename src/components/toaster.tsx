"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group border border-text-primary/10 bg-white/80 backdrop-blur-xl text-text-primary shadow-2xl rounded-2xl p-4 flex items-center gap-3",
          description: "text-text-auxiliary text-xs font-medium",
          actionButton: "bg-accent text-bg-primary font-bold rounded-lg px-3 py-1.5 text-xs transition-all hover:scale-105 active:scale-95",
          cancelButton: "bg-bg-secondary text-text-primary font-bold rounded-lg px-3 py-1.5 text-xs transition-all hover:scale-105",
        },
      }}
    />
  );
}
