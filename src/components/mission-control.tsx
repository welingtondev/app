"use client";

import {
  startTransition,
  useEffect,
  useEffectEvent,
  useState,
} from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  Brain,
  CheckCircle2,
  Coffee,
  MoonStar,
  Pause,
  Play,
  Sparkles,
  TimerReset,
} from "lucide-react";
import { completeMission, logStudy } from "@/actions";
import {
  AttentionMission,
  getAdaptiveSessionPlan,
  getBatteryMessage,
} from "@/lib/attention";

interface MissionControlProps {
  nextMission: AttentionMission | null;
  averageSessionMinutes: number;
  habitReminder: string;
  missionChunks: string[];
  feynmanPrompt: string;
}

type SessionState = "idle" | "running" | "complete";

const BATTERY_LEVELS = Array.from({ length: 10 }, (_, index) => index + 1);

export function MissionControl({
  nextMission,
  averageSessionMinutes,
  habitReminder,
  missionChunks,
  feynmanPrompt,
}: MissionControlProps) {
  const [batteryLevel, setBatteryLevel] = useState(6);
  const [sessionState, setSessionState] = useState<SessionState>("idle");
  const [timeLeft, setTimeLeft] = useState(0);
  const [saved, setSaved] = useState<"none" | "logged" | "completed">("none");
  const [reflection, setReflection] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const plan = getAdaptiveSessionPlan(averageSessionMinutes, batteryLevel);

  useEffect(() => {
    if (sessionState === "idle") {
      setTimeLeft(plan.focusMinutes * 60);
    }
  }, [plan, sessionState]);

  const finishSession = useEffectEvent(() => {
    setSessionState("complete");
    setTimeLeft(0);
    playRewardChime();
  });

  const tick = useEffectEvent(() => {
    setTimeLeft((current) => {
      if (current <= 1) {
        finishSession();
        return 0;
      }

      return current - 1;
    });
  });

  useEffect(() => {
    if (sessionState !== "running") return;

    const interval = window.setInterval(() => {
      tick();
    }, 1000);

    return () => window.clearInterval(interval);
  }, [sessionState]);

  const handleStart = () => {
    setSaved("none");
    setSessionState("running");
    setTimeLeft(plan.focusMinutes * 60);
  };

  const handleReset = () => {
    setSessionState("idle");
    setTimeLeft(plan.focusMinutes * 60);
  };

  const handleSave = (markMissionCompleted: boolean) => {
    if (!nextMission) return;

    setIsSubmitting(true);

    startTransition(async () => {
      try {
        await logStudy(
          nextMission.subject || "Sessão guiada",
          nextMission.title,
          plan.focusMinutes,
          getMoodBefore(batteryLevel),
          "focused",
          reflection || feynmanPrompt,
        );

        if (markMissionCompleted) {
          await completeMission(nextMission.id);
          setSaved("completed");
        } else {
          setSaved("logged");
        }
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  const formattedTime = formatTime(timeLeft);

  return (
    <>
      <section className="mission-shell relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,_rgba(212,162,76,0.25),_transparent_65%)]" />
        <div className="relative flex flex-col gap-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="eyebrow mb-3">Controle de Missão</p>
              <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-text-primary md:text-4xl">
                {nextMission
                  ? "Você não precisa decidir. Sua próxima missão já está pronta."
                  : "Seu radar está limpo. Vamos criar a próxima missão guiada."}
              </h1>
            </div>
            <div className="rounded-2xl border border-white/60 bg-white/75 px-4 py-3 shadow-[0_12px_30px_rgba(47,62,78,0.08)] backdrop-blur">
              <p className="text-sm text-text-auxiliary">Lembrete de hábito</p>
              <p className="mt-1 max-w-xs text-sm font-medium text-text-primary">
                {habitReminder}
              </p>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
            <div className="rounded-[2rem] border border-white/70 bg-[#fffdf8] p-6 shadow-[0_20px_50px_rgba(47,62,78,0.09)] md:p-8">
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="chip chip-accent">{plan.label}</span>
                  {nextMission?.subject && <span className="chip">{nextMission.subject}</span>}
                  {nextMission?.priority ? (
                    <span className="chip">Prioridade {nextMission.priority}/5</span>
                  ) : null}
                </div>

                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-text-auxiliary/80">
                    Próxima missão
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-text-primary md:text-3xl">
                    {nextMission?.title || "Criar uma missão de 20 minutos"}
                  </h2>
                  <p className="mt-3 max-w-2xl text-base leading-7 text-text-auxiliary">
                    {nextMission?.description ||
                      "Quando a decisão pesa, a melhor estratégia é transformar o estudo em um passo único, pequeno e executável."}
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <StatCard
                    label="Foco sugerido"
                    value={`${plan.focusMinutes} min`}
                    helper={plan.reason}
                    icon={<MoonStar className="h-5 w-5 text-accent" />}
                  />
                  <StatCard
                    label="Pausa guiada"
                    value={`${plan.breakMinutes} min`}
                    helper="Recupere atenção sem quebrar o ritmo."
                    icon={<Coffee className="h-5 w-5 text-xp-bar" />}
                  />
                  <StatCard
                    label="Recompensa"
                    value={`+${nextMission?.xp_reward ?? 10} XP`}
                    helper="Cada sprint concluído aparece no seu mapa de calor."
                    icon={<Sparkles className="h-5 w-5 text-amber-500" />}
                  />
                </div>

                <div className="grid gap-4 rounded-[1.5rem] border border-mission-border/20 bg-bg-secondary/60 p-5 md:grid-cols-[1fr_auto] md:items-center">
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      Modo foco único ativado
                    </p>
                    <p className="mt-1 text-sm text-text-auxiliary">
                      {nextMission
                        ? `Senta aqui e vamos fazer "${nextMission.title}" por ${plan.focusMinutes} minutos.`
                        : `Senta aqui e vamos preparar uma missão de ${plan.focusMinutes} minutos sem sobrecarregar seu cérebro.`}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleStart}
                      className="btn-hero inline-flex items-center gap-2"
                    >
                      <Play className="h-4 w-4" />
                      Iniciar Próxima Missão
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="btn-secondary inline-flex items-center gap-2"
                    >
                      <TimerReset className="h-4 w-4" />
                      Recalibrar
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="rounded-[1.5rem] border border-mission-border/25 bg-white p-5">
                    <p className="text-sm font-medium text-text-primary">
                      Check-in de entrada
                    </p>
                    <p className="mt-1 text-sm text-text-auxiliary">
                      Como está sua bateria hoje? A plataforma ajusta a dificuldade por você.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {BATTERY_LEVELS.map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setBatteryLevel(level)}
                          className={`h-10 w-10 rounded-full border text-sm font-semibold transition ${
                            batteryLevel === level
                              ? "border-accent bg-accent text-white shadow-[0_10px_20px_rgba(212,162,76,0.28)]"
                              : "border-mission-border/30 bg-bg-primary text-text-primary hover:border-accent/50"
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                    <p className="mt-4 rounded-2xl bg-bg-secondary px-4 py-3 text-sm text-text-primary">
                      {getBatteryMessage(batteryLevel)}
                    </p>
                  </div>

                  <div className="rounded-[1.5rem] border border-mission-border/25 bg-white p-5">
                    <div className="flex items-center gap-2 text-text-primary">
                      <Brain className="h-5 w-5 text-accent" />
                      <p className="text-sm font-medium">Chunking automático</p>
                    </div>
                    <div className="mt-4 space-y-3">
                      {missionChunks.map((chunk) => (
                        <div
                          key={chunk}
                          className="rounded-2xl border border-mission-border/15 bg-bg-primary/70 px-4 py-3 text-sm leading-6 text-text-primary"
                        >
                          {chunk}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <aside className="space-y-4">
              <div className="mission-card-soft">
                <p className="text-sm font-medium text-text-primary">Feynman automatizado</p>
                <p className="mt-2 text-sm leading-6 text-text-auxiliary">{feynmanPrompt}</p>
                <Link
                  href="/chat"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
                >
                  Abrir tutor cobrador
                </Link>
              </div>

              <div className="mission-card-soft">
                <p className="text-sm font-medium text-text-primary">Após o sprint</p>
                <textarea
                  value={reflection}
                  onChange={(event) => setReflection(event.target.value)}
                  rows={4}
                  placeholder="Escreva em 2 linhas o que ficou claro ou onde ainda travou..."
                  className="mt-3 w-full rounded-2xl border border-mission-border/20 bg-white px-4 py-3 text-sm text-text-primary outline-none ring-0 placeholder:text-text-auxiliary/70 focus:border-accent"
                />
                <div className="mt-4 grid gap-3">
                  <button
                    type="button"
                    onClick={() => handleSave(false)}
                    disabled={sessionState !== "complete" || isSubmitting || !nextMission}
                    className="btn-secondary justify-center disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Registrar sprint
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSave(true)}
                    disabled={sessionState !== "complete" || isSubmitting || !nextMission}
                    className="btn-primary justify-center disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Registrar e concluir missão
                  </button>
                </div>
                {saved !== "none" && (
                  <p className="mt-4 flex items-center gap-2 text-sm font-medium text-xp-bar">
                    <CheckCircle2 className="h-4 w-4" />
                    {saved === "completed"
                      ? "Sprint registrado e missão concluída."
                      : "Sprint registrado no seu progresso."}
                  </p>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {sessionState === "running" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(26,34,44,0.82)] p-6 backdrop-blur-md">
          <div className="w-full max-w-3xl rounded-[2rem] border border-white/10 bg-[linear-gradient(160deg,rgba(250,248,244,0.96),rgba(234,241,246,0.94))] p-8 shadow-[0_35px_120px_rgba(0,0,0,0.35)]">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow mx-auto mb-4 w-fit">Modo Deep Work</p>
              <h2 className="text-3xl font-semibold text-text-primary md:text-4xl">
                {nextMission?.title || "Foco guiado em andamento"}
              </h2>
              <p className="mt-4 text-base leading-7 text-text-auxiliary">
                Menos menus, menos decisão, menos ruído. Só você, o material e um sprint claro.
              </p>

              <div className="mt-10 rounded-[2rem] border border-white/70 bg-white/70 px-8 py-10 shadow-[0_20px_50px_rgba(47,62,78,0.12)]">
                <p className="text-sm uppercase tracking-[0.26em] text-text-auxiliary">
                  Tempo restante
                </p>
                <p className="mt-4 text-6xl font-semibold tracking-tight text-text-primary md:text-7xl">
                  {formattedTime}
                </p>
                <p className="mt-4 text-sm text-text-auxiliary">
                  Quando terminar, o app vai te puxar para a explicação Feynman.
                </p>
              </div>

              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn-secondary inline-flex items-center gap-2"
                >
                  <Pause className="h-4 w-4" />
                  Encerrar sprint
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function StatCard({
  label,
  value,
  helper,
  icon,
}: {
  label: string;
  value: string;
  helper: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-[1.5rem] border border-mission-border/20 bg-white px-4 py-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-auxiliary">{label}</p>
        {icon}
      </div>
      <p className="mt-3 text-2xl font-semibold text-text-primary">{value}</p>
      <p className="mt-2 text-sm leading-6 text-text-auxiliary">{helper}</p>
    </div>
  );
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${seconds}`;
}

function getMoodBefore(level: number) {
  if (level <= 3) return "tired";
  if (level <= 5) return "anxious";
  if (level <= 7) return "neutral";
  return "excited";
}

function playRewardChime() {
  if (typeof window === "undefined") return;

  const context = new window.AudioContext();
  const notes = [523.25, 659.25, 783.99];

  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, context.currentTime + index * 0.12);
    gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + index * 0.12 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + index * 0.12 + 0.22);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(context.currentTime + index * 0.12);
    oscillator.stop(context.currentTime + index * 0.12 + 0.24);
  });
}
