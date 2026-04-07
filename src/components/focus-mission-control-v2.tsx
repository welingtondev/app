"use client";

import { startTransition, useEffect, useEffectEvent, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Pause, Play, Sparkles, Volume2 } from "lucide-react";
import { completeMission, logStudy, saveFeynmanMemory } from "@/actions";
import { getAdaptiveSessionPlan, getBatteryMessage, type AttentionAutopilotTarget } from "@/lib/attention";

interface FocusMissionControlV2Props {
  autopilotTarget: AttentionAutopilotTarget;
  averageSessionMinutes: number;
  habitReminder: string;
}

type SessionState = "idle" | "running" | "complete";

export function FocusMissionControlV2({
  autopilotTarget,
  averageSessionMinutes,
  habitReminder,
}: FocusMissionControlV2Props) {
  const [batteryLevel, setBatteryLevel] = useState(6);
  const [sessionState, setSessionState] = useState<SessionState>("idle");
  const [timeLeft, setTimeLeft] = useState(0);
  const [reflection, setReflection] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [memorySummary, setMemorySummary] = useState("");
  const [showNudge, setShowNudge] = useState(false);
  const [rewardVisible, setRewardVisible] = useState(false);

  const plan = getAdaptiveSessionPlan(averageSessionMinutes, batteryLevel);
  const earnedXp = autopilotTarget.mission?.xp_reward || Math.max(plan.focusMinutes, 10);
  const completionPrompt = autopilotTarget.prompt;

  useEffect(() => {
    if (sessionState === "idle") {
      setTimeLeft(plan.focusMinutes * 60);
    }
  }, [plan, sessionState]);

  const playRewardSound = useEffectEvent(() => {
    if (typeof window === "undefined") return;

    const AudioContextRef = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextRef) return;

    const context = new AudioContextRef();
    const now = context.currentTime;
    const notes = [523.25, 659.25, 783.99];

    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now + index * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.05, now + index * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.08 + 0.18);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now + index * 0.08);
      oscillator.stop(now + index * 0.08 + 0.2);
    });
  });

  const finishSession = useEffectEvent(() => {
    setSessionState("complete");
    setTimeLeft(0);
    setRewardVisible(true);
    playRewardSound();
    window.setTimeout(() => {
      setRewardVisible(false);
    }, 1800);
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

  useEffect(() => {
    if (sessionState !== "idle") {
      setShowNudge(false);
      return;
    }

    const timeout = window.setTimeout(() => {
      setShowNudge(true);
    }, 90000);

    return () => window.clearTimeout(timeout);
  }, [sessionState, autopilotTarget.title]);

  const handleStart = () => {
    setSaveMessage("");
    setShowNudge(false);
    setSessionState("running");
    setTimeLeft(plan.focusMinutes * 60);
  };

  const handleStop = () => {
    setSessionState("idle");
    setTimeLeft(plan.focusMinutes * 60);
  };

  const handleSave = (completeCurrentMission: boolean) => {
    setIsSubmitting(true);

    startTransition(async () => {
      try {
        await logStudy(
          autopilotTarget.subject,
          autopilotTarget.title,
          plan.focusMinutes,
          getMoodBefore(batteryLevel),
          "focused",
          reflection || completionPrompt,
        );

        if (reflection.trim()) {
          const memoryResult = await saveFeynmanMemory({
            subject: autopilotTarget.subject,
            topic: autopilotTarget.title,
            explanation: reflection,
            missionTitle: autopilotTarget.title,
          });

          if ("summary" in memoryResult && memoryResult.summary) {
            setMemorySummary(memoryResult.summary);
          }
        }

        if (completeCurrentMission && autopilotTarget.mission?.id) {
          await completeMission(autopilotTarget.mission.id);
          setSaveMessage("Bloco salvo, XP aplicado e missão concluída.");
        } else {
          setSaveMessage("Bloco salvo. Seu próximo passo já está logo abaixo.");
        }
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  const nextStepText = useMemo(() => {
    if (autopilotTarget.kind === "review") {
      return "Agora transforme o que você revisou em uma explicação simples ou abra o tutor para ser testado.";
    }

    return "Agora ou você conclui a missão, ou puxa uma pergunta Feynman curta para consolidar sem perder tração.";
  }, [autopilotTarget.kind]);

  return (
    <>
      <section className="mission-card relative overflow-hidden">
        {rewardVisible ? (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center pt-4">
            <div className="xp-reward-burst">
              <Sparkles className="h-4 w-4" />
              <span>+{earnedXp} XP</span>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <p className="eyebrow mb-3">Modo Piloto Automático</p>
              <h2 className="text-3xl font-semibold text-text-primary md:text-4xl">
                Sua próxima missão
              </h2>
              <p className="mt-3 text-sm leading-7 text-text-auxiliary">
                O FocoFlow já escolheu o menor próximo passo com maior impacto agora. Você não precisa decidir.
              </p>
            </div>

            <div className="rounded-[1.4rem] border border-mission-border/14 bg-bg-secondary/55 px-4 py-4 lg:max-w-xs">
              <p className="text-sm font-medium text-text-primary">Ritmo sugerido</p>
              <p className="mt-2 text-sm leading-6 text-text-auxiliary">{habitReminder}</p>
            </div>
          </div>

          <div className="rounded-[1.8rem] border border-accent/18 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(245,243,238,0.94))] p-5 md:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip chip-accent">{autopilotTarget.urgencyLabel}</span>
                  {autopilotTarget.mission?.status === "in_progress" ? (
                    <span className="chip">Continuar de onde parou</span>
                  ) : null}
                </div>
                <h3 className="mt-4 text-2xl font-semibold text-text-primary md:text-3xl">
                  {autopilotTarget.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-text-auxiliary">
                  {autopilotTarget.description}
                </p>
              </div>

              <div className="rounded-[1.3rem] bg-white/88 px-4 py-4 text-right shadow-sm lg:min-w-[180px]">
                <p className="text-xs uppercase tracking-[0.18em] text-text-auxiliary">Sprint</p>
                <p className="mt-2 text-3xl font-semibold text-text-primary">{plan.focusMinutes} min</p>
                <p className="mt-1 text-sm text-text-auxiliary">+ {earnedXp} XP ao fechar</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="rounded-[1.3rem] bg-white/82 px-4 py-4">
                <p className="text-sm font-medium text-text-primary">Plano direto</p>
                <div className="mt-3 space-y-2">
                  {autopilotTarget.chunks.map((chunk) => (
                    <div key={chunk} className="rounded-xl bg-bg-secondary/55 px-3 py-3 text-sm text-text-primary">
                      {chunk}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2 lg:min-w-[220px]">
                <button type="button" onClick={handleStart} className="btn-primary w-full justify-center px-5 py-4 text-base font-semibold">
                  <Play className="mr-2 h-4 w-4" />
                  {autopilotTarget.ctaLabel}
                </button>
                <Link
                  href={`/chat?mode=feynman&prompt=${encodeURIComponent(completionPrompt)}`}
                  className="btn-secondary w-full justify-center"
                >
                  Abrir tutor
                </Link>
              </div>
            </div>
          </div>

          {showNudge ? (
            <div className="rounded-[1.4rem] border border-mission-border/14 bg-bg-secondary/55 px-4 py-4">
              <p className="text-sm font-medium text-text-primary">Paralisia de decisão detectada</p>
              <p className="mt-2 text-sm leading-6 text-text-auxiliary">
                Isso é normal. Comece só pelo primeiro bloco acima e ignore todo o resto por {plan.focusMinutes} minutos.
              </p>
            </div>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-[1.4rem] border border-mission-border/14 bg-white px-4 py-4">
              <p className="text-sm font-medium text-text-primary">Como está sua bateria?</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {Array.from({ length: 10 }, (_, index) => index + 1).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setBatteryLevel(level)}
                    className={`h-9 w-9 rounded-full border text-sm font-medium ${
                      batteryLevel === level
                        ? "border-accent bg-accent text-white"
                        : "border-mission-border/20 bg-bg-primary text-text-primary"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-sm leading-6 text-text-auxiliary">{getBatteryMessage(batteryLevel)}</p>
            </div>

            <div className="rounded-[1.4rem] border border-mission-border/14 bg-white px-4 py-4">
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-accent" />
                <p className="text-sm font-medium text-text-primary">Fechamento Feynman</p>
              </div>
              <p className="mt-3 text-sm leading-6 text-text-auxiliary">{completionPrompt}</p>
              <textarea
                value={reflection}
                onChange={(event) => setReflection(event.target.value)}
                rows={4}
                placeholder="Explique com suas palavras o que entendeu. Isso vira memória de revisão."
                className="mt-4 w-full rounded-[1.3rem] border border-mission-border/18 bg-bg-primary/70 px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
              />

              {memorySummary ? (
                <div className="mt-4 rounded-[1.2rem] bg-bg-secondary/55 px-4 py-4">
                  <p className="text-sm font-medium text-text-primary">Resumo salvo</p>
                  <p className="mt-2 text-sm text-text-auxiliary">{memorySummary}</p>
                </div>
              ) : null}
            </div>
          </div>

          {sessionState === "complete" ? (
            <div className="grid gap-4 lg:grid-cols-[0.88fr_1.12fr]">
              <div className="rounded-[1.5rem] border border-[#d9c08b] bg-[#fff8e9] px-5 py-5">
                <p className="text-sm font-semibold text-[#8b6419]">Recompensa imediata</p>
                <h4 className="mt-2 text-2xl font-semibold text-text-primary">Sprint concluído</h4>
                <p className="mt-2 text-sm leading-6 text-text-auxiliary">
                  Você fechou um bloco de {plan.focusMinutes} minutos. Registre agora enquanto a informação ainda está quente.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSave(false)}
                    disabled={isSubmitting}
                    className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Salvar bloco
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSave(true)}
                    disabled={isSubmitting || !autopilotTarget.mission?.id}
                    className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Salvar e concluir
                  </button>
                </div>
                {saveMessage ? (
                  <p className="mt-4 flex items-center gap-2 text-sm font-medium text-xp-bar">
                    <CheckCircle2 className="h-4 w-4" />
                    {saveMessage}
                  </p>
                ) : null}
              </div>

              <div className="rounded-[1.5rem] border border-mission-border/14 bg-white px-5 py-5">
                <p className="text-sm font-medium text-text-primary">Próximo passo</p>
                <p className="mt-2 text-sm leading-7 text-text-auxiliary">{nextStepText}</p>
                <div className="mt-4 rounded-[1.2rem] bg-bg-secondary/55 px-4 py-4 text-sm text-text-primary">
                  {completionPrompt}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={handleStart} className="btn-secondary">
                    Fazer mais um bloco
                  </button>
                  <Link
                    href={`/chat?mode=feynman&prompt=${encodeURIComponent(completionPrompt)}`}
                    className="btn-secondary"
                  >
                    Ser testado agora
                  </Link>
                  <Link href="/missions" className="inline-flex items-center gap-2 px-1 text-sm font-medium text-accent hover:underline">
                    Ver fila completa <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {sessionState === "running" ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(28,35,43,0.78)] p-6">
          <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-[#f8f5ef] px-8 py-10 text-center shadow-[0_30px_80px_rgba(0,0,0,0.22)]">
            <p className="eyebrow mx-auto mb-4 w-fit">Deep Work</p>
            <h3 className="text-3xl font-semibold text-text-primary">{autopilotTarget.title}</h3>
            <p className="mt-4 text-6xl font-semibold tracking-tight text-text-primary">{formatTime(timeLeft)}</p>
            <p className="mt-3 text-sm text-text-auxiliary">
              Agora é só você, o material e um único alvo.
            </p>
            <button type="button" onClick={handleStop} className="btn-secondary mt-8">
              <Pause className="mr-2 h-4 w-4" />
              Encerrar sprint
            </button>
          </div>
        </div>
      ) : null}
    </>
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
