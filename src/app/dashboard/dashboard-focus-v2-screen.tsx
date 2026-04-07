import { createClient } from "@/utils/supabase/server";
import { DashboardView } from "./dashboard-view";
import { 
  getAutopilotTarget, 
  type AttentionMission, 
  type AttentionProfile, 
  type StudyLogEntry 
} from "@/lib/attention";
import { buildFallbackMemoriesFromLogs, buildLearningCoachSnapshot, type LearningMemory } from "@/lib/learning";

export default async function DashboardFocusV2Screen() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const [
    { data: profileData },
    { data: missionsData },
    { data: logsData },
    { data: memoriesData, error: memoriesError },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("missions").select("*").eq("user_id", user.id).order("priority", { ascending: false }),
    supabase.from("study_logs").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
    supabase.from("learning_memories").select("*").eq("user_id", user.id).limit(10),
  ]);

  const profile = profileData as AttentionProfile;
  const missions = (missionsData || []) as AttentionMission[];
  const logs = (logsData || []) as StudyLogEntry[];
  const memories = memoriesError ? buildFallbackMemoriesFromLogs(logs) : ((memoriesData || []) as LearningMemory[]);

  const coach = buildLearningCoachSnapshot({ memories, logs, nextMission: missions[0] });
  const autopilotTarget = getAutopilotTarget({ missions, dueReviews: coach.dueReviews });

  return (
    <DashboardView 
      profile={profile}
      nextMission={missions[0]}
      autopilotTarget={autopilotTarget}
    />
  );
}
