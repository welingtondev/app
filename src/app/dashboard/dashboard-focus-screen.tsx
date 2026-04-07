import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Brain,
  MessageSquareText,
  Target,
  UsersRound,
  Zap,
} from "lucide-react";
import { generateAdaptiveSchedule } from "@/actions";
import { FocusMissionControl } from "@/components/focus-mission-control";
import {
  type AttentionMission,
  type AttentionProfile,
  type StudyLogEntry,
  getFeynmanPrompt,
  getHabitReminder,
  getMissionChunks,
  selectNextMission,
} from "@/lib/attention";
import {
  buildFallbackMemoriesFromLogs,
  buildLearningCoachSnapshot,
  type LearningMemory,
} from "@/lib/learning";
import { createClient } from "@/utils/supabase/server";

export default async function DashboardFocusScreen() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile: AttentionProfile | null = null;
  let missions: AttentionMission[] = [];
  let logs: StudyLogEntry[] = [];
  let memories: LearningMemory[] = [];
  let schedule = "";
  let activeGroupCount = 0;

  if (user) {
    const [
      { data: profileData },
      { data: missionsData },
      { data: logsData },
      { data: memoriesData, error: memoriesError },
      { data: groupMembersData },
    ] = await Promise.all([
      supabase.from("profiles").select("full_name, xp, level, interests").eq("id", user.id).single(),
      supabase
        .from("missions")
        .select("id, title, description, xp_reward, status, mission_type, due_date, priority, subject")
        .eq("user_id", user.id)
        .in("status", ["pending", "in_progress"])
        .order("priority", { ascending: false })
        .order("due_date", { ascending: true, nullsFirst: false }),
      supabase
        .from("study_logs")
        .select("created_at, duration_minutes, subject, topic, notes")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(21),
      supabase
        .from("learning_memories")
        .select(
          "id, subject, topic, mission_title, simplified_summary, raw_explanation, knowledge_gaps, related_topics, practice_prompts, mastery_score, review_count, last_studied_at, next_review_at",
        )
        .eq("user_id", user.id)
        .order("next_review_at", { ascending: true })
        .limit(8),
      supabase.from("study_group_members").select("group_id").eq("user_id", user.id),
    ]);

    profile = profileData;
    missions = missionsData || [];
    logs = logsData || [];
    memories = memoriesError ? buildFallbackMemoriesFromLogs(logs) : (memoriesData as LearningMemory[]) || [];
    activeGroupCount = new Set(
      ((groupMembersData || []) as Array<{ group_id: string }>).map((item) => item.group_id),
    ).size;

    const scheduleResult = await generateAdaptiveSchedule();
    if (scheduleResult && "schedule" in scheduleResult) {
      schedule = scheduleResult.schedule || "";
    }
  }

  const nextMission = selectNextMission(missions);
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayStudyMinutes = logs
    .filter((log) => log.created_at.slice(0, 10) === todayKey)
    .reduce((sum, log) => sum + log.duration_minutes, 0);
  const averageSessionMinutes = logs.length
    ? Math.round(logs.reduce((sum, log) => sum + log.duration_minutes, 0) / logs.length)
    : 20;
  const missionChunks = getMissionChunks(nextMission);
  const feynmanPrompt = getFeynmanPrompt(nextMission);
  const todayLabel = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const habitReminder = getHabitReminder(profile, nextMission);
  const coach = buildLearningCoachSnapshot({
    memories,
    logs,
    nextMission,
  });
  const directionMessage = nextMission
    ? `Sente aqui e comece por "${nextMission.title}". Abra o material, ataque apenas o menor bloco util agora e feche explicando o que entendeu.`
    : coach.dueReviews[0]
      ? `Voce nao precisa escolher do zero. Revise "${coach.dueReviews[0].topic}" agora e use isso para recuperar tracao.`
      : "Comece pelo menor bloco de 10 minutos que permita sair da inercia hoje.";
  const directionPrompt = coach.dueReviews[0]?.prompt || feynmanPrompt;

  const currentXP = profile?.xp ?? 0;
  const currentLevel = profile?.level ?? 1;
  const xpForNextLevel = currentLevel * 100;
  const xpProgress = Math.min((currentXP / xpForNextLevel) * 100, 100);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow mb-2">Navegador de Atenção</p>
          <h1 className="text-3xl font-semibold text-text-primary">
            {profile?.full_name
              ? `${profile.full_name}, seu estudo já tem um próximo passo.`
              : "Seu estudo já tem um próximo passo."}
          </h1>
          <p className="mt-2 text-sm capitalize text-text-auxiliary">{todayLabel}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/missions/new" className="btn-primary">
            Nova missão
          </Link>
          <Link href="/chat" className="btn-secondary">
            Abrir tutor
          </Link>
          <Link href="/groups" className="btn-secondary">
            Grupos
          </Link>
        </div>
      </header>

      <FocusMissionControl
        nextMission={nextMission}
        averageSessionMinutes={averageSessionMinutes}
        habitReminder={habitReminder}
        missionChunks={missionChunks}
        feynmanPrompt={feynmanPrompt}
        directionMessage={directionMessage}
        directionPrompt={directionPrompt}
      />

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard
          icon={<Zap className="h-4 w-4 text-accent" />}
          title={`Nível ${currentLevel}`}
          value={`${currentXP} XP`}
          helper={`${Math.max(xpForNextLevel - currentXP, 0)} XP até o próximo nível`}
        >
          <div className="mt-3 xp-bar">
            <div className="xp-bar-fill" style={{ width: `${xpProgress}%` }} />
          </div>
        </InsightCard>
        <InsightCard
          icon={<Target className="h-4 w-4 text-xp-bar" />}
          title="Estudo de hoje"
          value={`${todayStudyMinutes} min`}
          helper="O progresso do dia precisa ser visível e imediato."
        />
        <InsightCard
          icon={<BookOpenCheck className="h-4 w-4 text-accent" />}
          title="Revisões Feynman"
          value={String(coach.dueReviews.length)}
          helper="Itens prontos para relembrar e consolidar."
        />
        <InsightCard
          icon={<UsersRound className="h-4 w-4 text-accent" />}
          title="Grupos ativos"
          value={String(activeGroupCount)}
          helper="Atalhos para salas compartilhadas sem baguncar a home."
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="mission-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow mb-2">Rota do Dia</p>
              <h2 className="text-xl text-text-primary">Só o que vale olhar agora</h2>
            </div>
            <Link href="/missions" className="text-sm font-medium text-accent hover:underline">
              Ver fila
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {missions.length > 0 ? (
              missions.slice(0, 3).map((mission, index) => (
                <div
                  key={mission.id}
                  className={`rounded-2xl border px-4 py-4 ${
                    nextMission?.id === mission.id
                      ? "border-accent/35 bg-[#fffaf0]"
                      : "border-mission-border/18 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-text-auxiliary">
                        {nextMission?.id === mission.id ? "próxima missão" : `fila ${index + 1}`}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold text-text-primary">{mission.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-text-auxiliary">
                        {mission.description || "Meta curta, clara e pronta para virar sprint."}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-accent">+{mission.xp_reward} XP</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-mission-border/30 bg-white px-4 py-6 text-center">
                <p className="text-sm text-text-primary">Nenhuma missão ativa no radar.</p>
                <Link href="/missions/new" className="mt-4 inline-flex text-sm font-medium text-accent hover:underline">
                  Criar primeira missão
                </Link>
              </div>
            )}
          </div>

          {schedule ? (
            <div className="mt-5 rounded-2xl border border-mission-border/16 bg-bg-secondary/55 px-4 py-4">
              <p className="text-sm font-medium text-text-primary">Ajuste da IA para hoje</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-text-auxiliary">{schedule}</p>
            </div>
          ) : null}
        </div>

        <div className="mission-card">
          <div className="flex items-center gap-3">
            <Brain className="h-5 w-5 text-accent" />
            <div>
              <p className="eyebrow mb-2">Ciclo Feynman</p>
              <h2 className="text-xl text-text-primary">Memória, revisão e conteúdo relacionado</h2>
            </div>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <p className="text-sm font-medium text-text-primary">Foco atual</p>
              <p className="mt-2 rounded-2xl border border-mission-border/16 bg-white px-4 py-4 text-sm text-text-primary">
                {coach.currentFocusLabel}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-text-primary">Revisar agora</p>
              <div className="mt-3 space-y-3">
                {coach.dueReviews.length > 0 ? (
                  coach.dueReviews.map((item) => (
                    <div key={`${item.subject}-${item.topic}`} className="rounded-2xl border border-mission-border/16 bg-white px-4 py-4">
                      <p className="text-sm font-semibold text-text-primary">{item.topic}</p>
                      <p className="mt-1 text-sm text-text-auxiliary">{item.prompt}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.14em] text-text-auxiliary">
                        {item.dueLabel} • {item.masteryLabel}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-2xl border border-mission-border/16 bg-white px-4 py-4 text-sm text-text-auxiliary">
                    Quando você salvar explicações Feynman, elas começam a voltar aqui como revisão ativa.
                  </p>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-text-primary">Conteúdos relacionados</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {coach.relatedTopics.length > 0 ? (
                  coach.relatedTopics.map((topic) => <span key={topic} className="chip">{topic}</span>)
                ) : (
                  <span className="text-sm text-text-auxiliary">Ainda sem relações suficientes para sugerir.</span>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-mission-border/16 bg-bg-secondary/55 px-4 py-4">
              <div className="flex items-center gap-2 text-text-primary">
                <MessageSquareText className="h-4 w-4 text-accent" />
                <p className="text-sm font-medium">Ativar tutor com contexto do que você está estudando</p>
              </div>
              <p className="mt-2 text-sm leading-6 text-text-auxiliary">
                O chat abre com base na missão atual, nas revisões pendentes e no que você já explicou.
              </p>
              <Link
                href={`/chat?mode=feynman&prompt=${encodeURIComponent(coach.dueReviews[0]?.prompt || feynmanPrompt)}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
              >
                Abrir tutor contextualizado <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function InsightCard({
  icon,
  title,
  value,
  helper,
  children,
}: {
  icon: ReactNode;
  title: string;
  value: string;
  helper: string;
  children?: ReactNode;
}) {
  return (
    <div className="mission-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-text-auxiliary">{title}</p>
          <p className="mt-2 text-2xl font-semibold text-text-primary">{value}</p>
          <p className="mt-1 text-sm leading-6 text-text-auxiliary">{helper}</p>
        </div>
        <div className="rounded-xl bg-bg-secondary/75 p-2.5">{icon}</div>
      </div>
      {children}
    </div>
  );
}
