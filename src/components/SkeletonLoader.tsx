"use client";

import { motion } from "framer-motion";

export function SkeletonLoader({ type = "card" }: { type?: "card" | "list" | "text" }) {
  if (type === "card") {
    return (
      <div className="glass-card p-10 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 skeleton rounded-2xl" />
          <div className="space-y-3 flex-1">
            <div className="h-4 w-24 skeleton" />
            <div className="h-8 w-full skeleton" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-20 w-full skeleton rounded-2xl" />
          <div className="grid grid-cols-3 gap-4">
            <div className="h-16 skeleton rounded-2xl" />
            <div className="h-16 skeleton rounded-2xl" />
            <div className="h-16 skeleton rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (type === "list") {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass-card p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 skeleton rounded-xl" />
              <div className="space-y-2">
                <div className="h-4 w-32 skeleton" />
                <div className="h-3 w-48 skeleton" />
              </div>
            </div>
            <div className="h-10 w-24 skeleton rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="h-4 w-full skeleton px-6" />
      <div className="h-4 w-[90%] skeleton px-6" />
      <div className="h-4 w-[95%] skeleton px-6" />
    </div>
  );
}

export function EmptyState({ title, description, icon, actionLabel, onAction }: { 
    title: string; 
    description: string; 
    icon: any;
    actionLabel?: string;
    onAction?: () => void;
}) {
    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center p-12 text-center bg-white/20 backdrop-blur-xl border border-dashed border-text-primary/10 rounded-[3rem]"
        >
            <div className="w-20 h-20 bg-bg-secondary rounded-[2rem] flex items-center justify-center text-text-auxiliary/40 mb-6 border border-text-primary/5">
                {icon}
            </div>
            <h3 className="text-2xl font-study font-bold text-text-primary tracking-tight">{title}</h3>
            <p className="text-sm text-text-auxiliary max-w-[280px] mt-2 mb-8 leading-relaxed font-medium">{description}</p>
            {actionLabel && (
                <button 
                    onClick={onAction}
                    className="bg-text-primary text-bg-primary px-8 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-text-primary/10 hover:scale-105 active:scale-95 transition-all"
                >
                    {actionLabel}
                </button>
            )}
        </motion.div>
    );
}
