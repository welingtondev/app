import { createClient } from "@/utils/supabase/server";
import { MinimalAppShell } from "./minimal-app-shell";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <MinimalAppShell userEmail={user.email}>
      {children}
    </MinimalAppShell>
  );
}
