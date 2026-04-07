import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CalendarClock,
  Flame,
  GraduationCap,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { generateAdaptiveSchedule } from "@/actions";
import { MissionControl } from "@/components/mission-control";
import {
  type AttentionMission,
  type AttentionProfile,
  type StudyLogEntry,
  getDailyHeatmap,
  getFeynmanPrompt,
  getHabitReminder,
  getMissionChunks,
  getTopSubjects,
  selectNextMission,
} from "@/lib/attention";
import { createClient } from "@/utils/supabase/server";

export default async function DashboardScreen() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile: AttentionProfile | null = null;
  let missions: AttentionMission[] = [];
  let logs: StudyLogEntry[] = [];
  let schedule = "";

  if (user) {
    const [{ data: profileData }, { data: missionsData }, { data: logsData }] = await Promise.all([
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
        .select("created_at, duration_minutes, subject, topic")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(21),
    ]);

    profile = profileData;
    missions = missionsData || [];
    logs = logsData || [];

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
  const heatmap = getDailyHeatmap(logs);
  const topSubjects = getTopSubjects(logs);
  const missionChunks = getMissionChunks(nextMission);
  const feynmanPrompt = getFeynmanPrompt(nextMission);
  const todayLabel = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const habitReminder = getHabitReminder(profile, nextMission);

  const currentXP = profile?.xp ?? 0;
  const currentLevel = profile?.level ?? 1;
  const xpForNextLevel = currentLevel * 100;
  const xpProgress = Math.min((currentXP / xpForNextLevel) * 100, 100);
  const streakDays = heatmap.filter((day) => day.minutes > 0).length;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="eyebrow mb-3">Navegador de Atenção</p>
          <h1 className="text-3xl font-semibold text-text-primary md:text-4xl">
            {profile?.full_name
              ? `${profile.full_name}, seu estudo de hoje já tem direção.`
              : "Seu estudo de hoje já tem direção."}
          </h1>
          <p className="mt-2 text-base capitalize text-text-auxiliary">{todayLabel}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/missions/new" className="btn-primary">
            Criar missão guiada
          </Link>
          <Link href="/chat" className="btn-secondary">
            Abrir tutor amigo e cobrador
          </Link>
        </div>
      </header>

      <MissionControl
        nextMission={nextMission}
        averageSessionMinutes={averageSessionMinutes}
        habitReminder={habitReminder}
        missionChunks={missionChunks}
        feynmanPrompt={feynmanPrompt}
      />

      <section className="grid gap-4 lg:grid-cols-4">
        <InsightCard
          icon={<Zap className="h-5 w-5 text-accent" />}
          title={`Nível ${currentLevel}`}
          value={`${currentXP} XP`}
          helper={`${Math.max(xpForNextLevel - currentXP, 0)} XP até o próximo salto`}
        >
          <div className="mt-4 xp-bar">
            <div className="xp-bar-fill" style={{ width: `${xpProgress}%` }} />
          </div>
        </InsightCard>

        <InsightCard
          icon={<Target className="h-5 w-5 text-xp-bar" />}
          title="Foco acumulado"
          value={`${todayStudyMinutes} min`}
          helper="Cada minuto focado alimenta sua barra e seu mapa de calor."
        />

        <InsightCard
          icon={<Flame className="h-5 w-5 text-amber-500" />}
          title="Presença recente"
          value={`${streakDays}/7`}
          helper="Dias com pelo menos um sprint registrado na última semana."
        />

        <InsightCard
          icon={<Brain className="h-5 w-5 text-sky-600" />}
          title="Timer adaptado"
          value={`${averageSessionMinutes} min`}
          helper="Média recente usada para ajustar seus próximos pomodoros."
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="mission-card">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="eyebrow mb-3">Rota do Dia</p>
              <h2 className="text-2xl text-text-primary">Missões em ordem de baixa fricção</h2>
            </div>
            <Link
              href="/missions"
              className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
            >
              Ver todas <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {missions.length > 0 ? (
              missions.slice(0, 4).map((mission, index) => (
                <div
                  key={mission.id}
                  className="rounded-[1.4rem] border border-mission-border/20 bg-white/80 p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="chip chip-accent">Passo {index + 1}</span>
                        <span className="chip">{mission.mission_type}</span>
                        {mission.due_date ? (
                          <span className="chip">
                            até {new Date(mission.due_date).toLocaleDateString("pt-BR")}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-3 text-xl font-semibold text-text-primary">
                        {mission.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-text-auxiliary">
                        {mission.description || "Meta curta, executável e pronta para virar sprint."}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-bg-secondary/70 px-4 py-3 text-right">
                      <p className="text-xs uppercase tracking-[0.2em] text-text-auxiliary">
                        recompensa
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-accent">
                        +{mission.xp_reward} XP
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-mission-border/35 bg-white/60 p-8 text-center">
                <p className="text-text-primary">Nenhuma missão ativa no radar.</p>
                <p className="mt-2 text-sm text-text-auxiliary">
                  Crie uma missão curta e o app passa a te guiar no próximo sprint.
                </p>
                <Link href="/missions/new" className="btn-primary mt-5">
                  Criar primeira missão
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="mission-card">
            <p className="eyebrow mb-3">Recompensa Visível</p>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl text-text-primary">Mapa de calor de produtividade</h2>
                <p className="mt-2 text-sm leading-6 text-text-auxiliary">
                  Seu cérebro vê progresso quando a consistência vira padrão visual.
                </p>
              </div>
              <Sparkles className="mt-1 h-6 w-6 text-accent" />
            </div>
            <div className="mt-6 grid grid-cols-7 gap-3">
              {heatmap.map((day) => (
                <div key={day.key} className="text-center">
                  <div
                    className={`mx-auto h-16 rounded-2xl border ${
                      day.intensity === "forte"
                        ? "border-xp-bar/40 bg-xp-bar"
                        : day.intensity === "media"
                          ? "border-xp-bar/30 bg-xp-bar/70"
                          : day.intensity === "leve"
                            ? "border-accent/30 bg-accent/45"
                            : "border-mission-border/15 bg-white"
                    }`}
                  />
                  <p className="mt-2 text-xs uppercase tracking-[0.12em] text-text-auxiliary">
                    {day.label}
                  </p>
                  <p className="mt-1 text-xs font-medium text-text-primary">{day.minutes}m</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mission-card">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-accent" />
              <h2 className="text-xl text-text-primary">Top matérias da semana</h2>
            </div>
            <div className="mt-5 space-y-3">
              {topSubjects.length > 0 ? (
                topSubjects.map((subject) => (
                  <div
                    key={subject.subject}
                    className="flex items-center justify-between rounded-2xl bg-white/80 px-4 py-3"
                  >
                    <p className="font-medium text-text-primary">{subject.subject}</p>
                    <p className="text-sm text-text-auxiliary">{subject.minutes} min</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-text-auxiliary">
                  Seus registros ainda estão vazios. O primeiro sprint já começa a desenhar esse mapa.
                </p>
              )}
            </div>
          </div>

          <div className="mission-card">
            <div className="flex items-center gap-3">
              <CalendarClock className="h-5 w-5 text-accent" />
              <h2 className="text-xl text-text-primary">Gatilho ativo da IA</h2>
            </div>
            <p className="mt-4 rounded-[1.4rem] bg-white/80 px-4 py-4 text-sm leading-6 text-text-primary">
              {habitReminder} Vamos fechar pelo menos um sprint hoje?
            </p>
            {schedule ? (
              <div className="mt-4 rounded-[1.4rem] bg-bg-secondary/70 px-4 py-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-text-primary">
                  <TrendingUp className="h-4 w-4 text-accent" />
                  Cronograma adaptativo
                </div>
                <p className="whitespace-pre-wrap text-sm leading-6 text-text-auxiliary">{schedule}</p>
              </div>
            ) : null}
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
          <p className="mt-3 text-3xl font-semibold text-text-primary">{value}</p>
          <p className="mt-2 text-sm leading-6 text-text-auxiliary">{helper}</p>
        </div>
        <div className="rounded-2xl bg-white/80 p-3">{icon}</div>
      </div>
      {children}
    </div>
  );
}
