"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, X, CheckCircle, Volume2, VolumeX, ArrowRight, Zap } from "lucide-react";
import confetti from "canvas-confetti";
import { logStudy, completeMission } from "@/actions";

interface AttentionMission {
  id: string;
  title: string;
  subject: string | null;
  xp_reward: number;
}

interface FocusSessionProps {
  mission: AttentionMission;
}

export default function FocusSession({ mission }: FocusSessionProps) {
  const router = useRouter();
  
  // Timer state
  const defaultDuration = 25 * 60; // 25 minutes default
  const [timeLeft, setTimeLeft] = useState(defaultDuration);
  const [isActive, setIsActive] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Audio state
  const [audioEnabled, setAudioEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem(`focus-timer-${mission.id}`);
    if (saved) {
      const { time, timestamp } = JSON.parse(saved);
      const elapsed = Math.floor((Date.now() - timestamp) / 1000);
      const remaining = Math.max(time - elapsed, 0);
      setTimeLeft(remaining);
      if (remaining > 0) setIsActive(true);
      else setHasEnded(true);
    }
  }, [mission.id]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      const interval = setInterval(() => {
        setTimeLeft((prev) => {
          const next = prev - 1;
          localStorage.setItem(`focus-timer-${mission.id}`, JSON.stringify({
            time: next,
            timestamp: Date.now()
          }));
          return next;
        });
      }, 1000);
      return () => clearInterval(interval);
    } else if (timeLeft === 0 && !hasEnded) {
      setHasEnded(true);
      setIsActive(false);
      localStorage.removeItem(`focus-timer-${mission.id}`);
      triggerConfetti();
    }
  }, [isActive, timeLeft, hasEnded, mission.id]);

  // Audio Logic: Brown Noise
  const startAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0.0;
    
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; 
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
    
    source.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    source.start();
    noiseNodeRef.current = source;
    gainNodeRef.current = gainNode;
  }, []);

  const stopAudio = useCallback(() => {
    if (noiseNodeRef.current) {
      noiseNodeRef.current.stop();
      noiseNodeRef.current.disconnect();
      noiseNodeRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (audioEnabled && isActive && !hasEnded) {
      startAudio();
    } else {
      stopAudio();
    }
    return () => stopAudio();
  }, [audioEnabled, isActive, hasEnded, startAudio, stopAudio]);

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  const handleFinish = async () => {
    setIsSaving(true);
    try {
      const minutesSpent = Math.ceil((defaultDuration - timeLeft) / 60) || 1;
      await logStudy(
        mission.subject || "Estudo",
        mission.title,
        minutesSpent,
        "focado",
        "concluído",
        "Sessão de Deep Work completada."
      );
      await completeMission(mission.id);
      setIsSaving(false);
      // Feedback visual antes de sair
    } catch (error) {
      console.error("Erro ao salvar:", error);
      setIsSaving(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((defaultDuration - timeLeft) / defaultDuration) * 100;

  return (
    <div className="fixed inset-0 bg-bg-primary flex flex-col items-center justify-center p-6 z-50">
      <AnimatePresence mode="wait">
        {!hasEnded ? (
          <motion.div 
            key="focus"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="w-full max-w-xl text-center space-y-12"
          >
            <div className={`space-y-4 transition-opacity duration-700 ${isActive ? 'opacity-30' : 'opacity-100'}`}>
              <p className="eyebrow text-accent">Missão em Curso</p>
              <h1 className="text-4xl font-bold font-lexend text-text-primary">{mission.title}</h1>
            </div>

            {/* Circular Timer Display */}
            <div className="relative w-72 h-72 mx-auto flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="144"
                  cy="144"
                  r="135"
                  fill="none"
                  stroke="#EAF1F6"
                  strokeWidth="8"
                />
                <motion.circle
                  cx="144"
                  cy="144"
                  r="135"
                  fill="none"
                  stroke="#5E7461"
                  strokeWidth="8"
                  strokeDasharray="848"
                  animate={{ strokeDashoffset: 848 - (848 * progress) / 100 }}
                  transition={{ duration: 1, ease: "linear" }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="relative z-10 space-y-1">
                <div className="text-7xl font-light font-mono text-text-primary tracking-tighter">
                  {formatTime(timeLeft)}
                </div>
                <p className="text-text-auxiliary text-sm font-medium">minutos restantes</p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col items-center gap-8">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setIsActive(!isActive)}
                  className="w-20 h-20 bg-text-primary text-white rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
                >
                  {isActive ? <Pause className="fill-current" /> : <Play className="fill-current ml-1" />}
                </button>
                
                <button
                  onClick={() => setAudioEnabled(!audioEnabled)}
                  className={`w-12 h-12 rounded-full border border-mission-border/30 flex items-center justify-center transition-all ${audioEnabled ? 'bg-accent/10 text-accent border-accent/30' : 'text-text-auxiliary hover:bg-bg-secondary'}`}
                  title={audioEnabled ? "Desligar Brown Noise" : "Ligar Brown Noise"}
                >
                  {audioEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                </button>
              </div>

              <div className={`flex items-center gap-4 transition-opacity duration-700 ${isActive ? 'opacity-30' : 'opacity-100'}`}>
                <button 
                  onClick={() => router.back()}
                  className="flex items-center gap-2 text-sm text-text-auxiliary hover:text-red-500 transition-colors"
                >
                  <X size={16} /> Desistir
                </button>
                <div className="w-px h-4 bg-mission-border/20"></div>
                <button 
                  onClick={() => setTimeLeft(0)}
                  className="text-sm text-text-auxiliary hover:text-text-primary transition-colors"
                >
                  Concluir agora
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="success"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md text-center space-y-8"
          >
            <div className="w-24 h-24 bg-xp-bar/10 text-xp-bar rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={48} className="animate-bounce" />
            </div>
            
            <div className="space-y-3">
              <h2 className="text-3xl font-bold font-lexend text-text-primary">Missão Cumprida!</h2>
              <p className="text-text-auxiliary">Seu foco foi impecável. Nível de dopamina saudável atingido.</p>
            </div>

            <div className="bg-white/50 border border-mission-border/20 rounded-3xl p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent/20 text-accent rounded-2xl flex items-center justify-center">
                  <Zap className="fill-current" />
                </div>
                <div className="text-left">
                  <p className="text-sm text-text-auxiliary">Recompensa</p>
                  <p className="text-xl font-bold text-text-primary">+{mission.xp_reward} XP</p>
                </div>
              </div>
              <div className="h-2 w-24 bg-bg-secondary rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.5, delay: 0.5 }}
                  className="h-full bg-xp-bar"
                />
              </div>
            </div>

            <button
              onClick={handleFinish}
              disabled={isSaving}
              className="w-full btn-primary h-14 flex items-center justify-center gap-3 text-lg"
            >
              {isSaving ? "Salvando..." : (
                <>
                  Ir para o próximo passo <ArrowRight size={20} />
                </>
              )}
            </button>
            
            {/* If saved successfully, we would redirect. For now, let's just use the state. */}
            {!isSaving && isSaving === false && (
              <button 
                onClick={() => router.push("/dashboard")}
                className="text-text-auxiliary text-sm hover:underline"
              >
                Voltar ao dashboard
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Background Micro-Interactions */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-accent/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-xp-bar/5 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
}
