"use client";

import { startTransition, useEffect, useEffectEvent, useState } from "react";
import Link from "next/link";
import {
  Brain,
  CheckCircle2,
  Pause,
  Play,
  TimerReset,
} from "lucide-react";
import { completeMission, logStudy, saveFeynmanMemory } from "@/actions";
import {
  type AttentionMission,
  getAdaptiveSessionPlan,
  getBatteryMessage,
} from "@/lib/attention";

interface FocusMissionControlProps {
  nextMission: AttentionMission | null;
  averageSessionMinutes: number;
  habitReminder: string;
  missionChunks: string[];
  feynmanPrompt: string;
  directionMessage: string;
  directionPrompt: string;
}

type SessionState = "idle" | "running" | "complete";

export function FocusMissionControl({
  nextMission,
  averageSessionMinutes,
  habitReminder,
  missionChunks,
  feynmanPrompt,
  directionMessage,
  directionPrompt,
}: FocusMissionControlProps) {
  const [batteryLevel, setBatteryLevel] = useState(6);
  const [sessionState, setSessionState] = useState<SessionState>("idle");
  const [timeLeft, setTimeLeft] = useState(0);
  const [reflection, setReflection] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [memorySummary, setMemorySummary] = useState("");
  const [showDirection, setShowDirection] = useState(false);
  const [showNudge, setShowNudge] = useState(false);

  const plan = getAdaptiveSessionPlan(averageSessionMinutes, batteryLevel);

  useEffect(() => {
    if (sessionState === "idle") {
      setTimeLeft(plan.focusMinutes * 60);
    }
  }, [plan, sessionState]);

  const finishSession = useEffectEvent(() => {
    setSessionState("complete");
    setTimeLeft(0);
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
    if (sessionState !== "idle" || !nextMission) {
      setShowNudge(false);
      return;
    }

    const timeout = window.setTimeout(() => {
      setShowNudge(true);
    }, 120000);

    return () => window.clearTimeout(timeout);
  }, [nextMission, sessionState]);

  const handleGuideMe = () => {
    setShowDirection(true);
    setShowNudge(false);
  };

  const handleStart = () => {
    setSaveMessage("");
    setShowNudge(false);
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
          nextMission.subject || "Sessao guiada",
          nextMission.title,
          plan.focusMinutes,
          getMoodBefore(batteryLevel),
          "focused",
          reflection || feynmanPrompt,
        );

        if (reflection.trim()) {
          const memoryResult = await saveFeynmanMemory({
            subject: nextMission.subject || nextMission.title,
            topic: nextMission.title,
            explanation: reflection,
            missionTitle: nextMission.title,
          });

          if ("summary" in memoryResult && memoryResult.summary) {
            setMemorySummary(memoryResult.summary);
          }
        }

        if (markMissionCompleted) {
          await completeMission(nextMission.id);
          setSaveMessage("Sprint salvo e missao concluida.");
        } else {
          setSaveMessage("Sprint salvo. Sua memoria Feynman foi atualizada.");
        }
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  return (
    <>
      <section className="mission-card">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="max-w-3xl">
              <p className="eyebrow mb-2">Controle de Missao</p>
              <h2 className="text-2xl font-semibold text-text-primary md:text-3xl">
                {nextMission?.title || "Crie uma missao curta para o proximo bloco"}
              </h2>
              <p className="mt-2 text-sm leading-7 text-text-auxiliary">
                {nextMission?.description ||
                  "Quando a decisao pesa, reduza o estudo a um bloco pequeno, claro e executavel."}
              </p>
            </div>

            <div className="rounded-2xl border border-mission-border/14 bg-bg-secondary/55 px-4 py-4 md:max-w-xs">
              <p className="text-sm font-medium text-text-primary">Lembrete util</p>
              <p className="mt-2 text-sm leading-6 text-text-auxiliary">{habitReminder}</p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
            <div className="rounded-2xl border border-mission-border/14 bg-white px-4 py-4">
              <p className="text-sm text-text-auxiliary">Proximo bloco recomendado</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">
                {plan.focusMinutes} min de foco + {plan.breakMinutes} min de pausa
              </p>
              <p className="mt-1 text-sm text-text-auxiliary">{plan.reason}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleGuideMe} className="btn-secondary">
                Me Direcione
              </button>
              <button type="button" onClick={handleStart} className="btn-primary">
                <Play className="mr-2 h-4 w-4" />
                Iniciar proxima missao
              </button>
              <button type="button" onClick={handleReset} className="btn-secondary">
                <TimerReset className="mr-2 h-4 w-4" />
                Recalibrar
              </button>
            </div>
          </div>

          {showDirection ? (
            <div className="rounded-2xl border border-accent/20 bg-[#fffaf0] px-4 py-4">
              <p className="text-sm font-medium text-text-primary">Rota sem decisao</p>
              <p className="mt-2 text-sm leading-6 text-text-auxiliary">{directionMessage}</p>
              <p className="mt-3 rounded-xl bg-white px-3 py-3 text-sm text-text-primary">{directionPrompt}</p>
            </div>
          ) : null}

          {showNudge ? (
            <div className="rounded-2xl border border-mission-border/14 bg-bg-secondary/55 px-4 py-4">
              <p className="text-sm font-medium text-text-primary">Travou? Eu destravo.</p>
              <p className="mt-2 text-sm leading-6 text-text-auxiliary">
                A paralisia da decisao e normal. Vamos por {nextMission?.title || "um bloco curto"} e so isso por agora.
              </p>
              <button
                type="button"
                onClick={handleGuideMe}
                className="mt-3 text-sm font-medium text-accent hover:underline"
              >
                Ver direcao sugerida
              </button>
            </div>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-2xl border border-mission-border/14 bg-white px-4 py-4">
              <p className="text-sm font-medium text-text-primary">Check-in de energia</p>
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

            <div className="rounded-2xl border border-mission-border/14 bg-white px-4 py-4">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-accent" />
                <p className="text-sm font-medium text-text-primary">Chunking automatico</p>
              </div>
              <div className="mt-4 space-y-2">
                {missionChunks.map((chunk) => (
                  <div key={chunk} className="rounded-xl bg-bg-secondary/55 px-3 py-3 text-sm text-text-primary">
                    {chunk}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-mission-border/14 bg-white px-4 py-4">
            <p className="text-sm font-medium text-text-primary">Fechamento Feynman</p>
            <p className="mt-2 text-sm text-text-auxiliary">{feynmanPrompt}</p>
            <textarea
              value={reflection}
              onChange={(event) => setReflection(event.target.value)}
              rows={4}
              placeholder="Explique com suas palavras o que voce entendeu. Isso vai virar memoria de revisao."
              className="mt-4 w-full rounded-2xl border border-mission-border/20 bg-bg-primary/70 px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
            />

            {memorySummary ? (
              <div className="mt-4 rounded-2xl bg-bg-secondary/55 px-4 py-4">
                <p className="text-sm font-medium text-text-primary">Resumo salvo</p>
                <p className="mt-2 text-sm text-text-auxiliary">{memorySummary}</p>
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleSave(false)}
                disabled={sessionState !== "complete" || isSubmitting || !nextMission}
                className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                Salvar sprint
              </button>
              <button
                type="button"
                onClick={() => handleSave(true)}
                disabled={sessionState !== "complete" || isSubmitting || !nextMission}
                className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                Salvar e concluir
              </button>
              <Link
                href={`/chat?mode=feynman&prompt=${encodeURIComponent(directionPrompt)}`}
                className="btn-secondary"
              >
                Abrir tutor Feynman
              </Link>
            </div>

            {saveMessage ? (
              <p className="mt-4 flex items-center gap-2 text-sm font-medium text-xp-bar">
                <CheckCircle2 className="h-4 w-4" />
                {saveMessage}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {sessionState === "running" ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(28,35,43,0.78)] p-6">
          <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-[#f8f5ef] px-8 py-10 text-center shadow-[0_30px_80px_rgba(0,0,0,0.22)]">
            <p className="eyebrow mx-auto mb-4 w-fit">Deep Work</p>
            <h3 className="text-3xl font-semibold text-text-primary">
              {nextMission?.title || "Seu bloco de foco esta em andamento"}
            </h3>
            <p className="mt-4 text-6xl font-semibold tracking-tight text-text-primary">
              {formatTime(timeLeft)}
            </p>
            <p className="mt-3 text-sm text-text-auxiliary">
              Agora e so voce, o material e um unico alvo.
            </p>
            <button type="button" onClick={handleReset} className="btn-secondary mt-8">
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

