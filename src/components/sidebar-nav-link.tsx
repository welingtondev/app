"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function SidebarNavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isActive = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`flex items-center gap-3 rounded-[1rem] px-3 py-3 text-sm font-medium transition-all duration-200 ${
        isActive
          ? "bg-white text-text-primary shadow-[0_10px_24px_rgba(47,62,78,0.08)] ring-1 ring-mission-border/10"
          : "text-text-primary hover:bg-bg-secondary/45"
      }`}
    >
      <span className={isActive ? "text-accent" : "text-accent/85"}>{icon}</span>
      <span>{children}</span>
    </Link>
  );
}
