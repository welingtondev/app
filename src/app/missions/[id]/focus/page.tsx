import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import FocusSession from "./focus-session";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function FocusPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: mission, error } = await supabase
    .from("missions")
    .select("id, title, subject, xp_reward")
    .eq("id", id)
    .single();

  if (error || !mission) {
    notFound();
  }

  return (
    <main className="min-h-screen">
      <FocusSession mission={mission as any} />
    </main>
  );
}
