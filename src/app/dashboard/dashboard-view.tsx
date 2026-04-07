"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Zap, 
  Brain, 
  FileText, 
  Battery as BatteryIcon, 
  ChevronRight, 
  Sparkles,
  SearchCode,
  LayoutDashboard,
  Navigation,
  Wind
} from "lucide-react";
import { AtennavChat } from "@/components/AtennavChat";
import type { 
  AttentionAutopilotTarget, 
  AttentionMission, 
  AttentionProfile 
} from "@/lib/attention";

export function DashboardView({ 
  profile, 
  nextMission, 
  autopilotTarget 
}: { 
  profile: AttentionProfile; 
  nextMission: AttentionMission | null; 
  autopilotTarget: AttentionAutopilotTarget;
}) {
  const [battery, setBattery] = useState(3); // 1-5
  const [showChat, setShowChat] = useState(false);

  const isLowEnergy = battery === 1;

  return (
    <div className="space-y-12 pb-24">
      {/* Header Sapphire Glass */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-white/40 backdrop-blur-3xl p-8 rounded-[2.5rem] border-[0.5px] border-text-primary/10 shadow-2xl">
        <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-text-primary rounded-3xl flex items-center justify-center text-bg-primary shadow-2xl">
                <LayoutDashboard className="w-8 h-8" />
            </div>
            <div>
                <h1 className="text-4xl font-study font-bold text-text-primary tracking-tighter">
                    Olá, {profile?.full_name?.split(" ")[0] || "Explorador"}
                </h1>
                <p className="text-text-auxiliary text-sm font-medium mt-1">Navegação autorizada. Qual o plano de hoje?</p>
            </div>
        </div>

        <div className="flex items-center gap-6 bg-bg-secondary/40 p-3 rounded-[2rem] border-[0.5px] border-text-primary/5">
          <div className="px-4 flex items-center gap-3">
            <BatteryIcon className={`w-5 h-5 ${battery <= 1 ? "text-red-500 animate-pulse" : "text-blue-500"}`} />
            <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-text-auxiliary/60 block">Bateria Humana</span>
                <span className="text-xs font-bold text-text-primary">{battery}/5</span>
            </div>
          </div>
          <div className="flex gap-2 pr-2">
            {[1, 2, 3, 4, 5].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setBattery(lvl)}
                className={`w-10 h-10 rounded-2xl font-black text-xs transition-all duration-300 ${
                  battery === lvl 
                    ? "bg-text-primary text-bg-primary shadow-2xl scale-110" 
                    : "bg-white text-text-auxiliary/40 hover:text-text-primary hover:bg-white"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10">
        <div className="space-y-10">
          {/* Deck de Comando Central */}
          <section className="relative group">
            <div className={`glass-card p-12 rounded-[3rem] border-[0.5px] relative z-10 transition-all duration-500 ${
              isLowEnergy ? "border-red-500/20 shadow-red-500/5" : "border-white/80"
            }`}>
              <div className="flex items-start justify-between mb-10">
                <div>
                  <div className="eyebrow mb-6 bg-accent/5 text-accent border-accent/10 px-4 py-2 text-[10px] tracking-[0.3em]">Comando Central</div>
                  <h2 className="text-5xl font-study font-bold text-text-primary tracking-tighter leading-none mb-4">
                    {isLowEnergy ? "Simplifique Tudo." : "Qual é o seu foco agora?"}
                  </h2>
                  <p className="text-text-auxiliary font-medium text-base">Inicie uma navegação de aprendizado em segundos.</p>
                </div>
                <div className="w-20 h-20 bg-text-primary/5 rounded-[2.5rem] flex items-center justify-center text-text-primary border-[0.5px] border-text-primary/10">
                  <Navigation className="w-10 h-10" />
                </div>
              </div>

              {!isLowEnergy && (
                <div className="relative mb-12 group/input">
                  <input 
                    type="text" 
                    placeholder="Cole um texto, suba um arquivo ou tire uma foto..."
                    className="w-full bg-white/40 backdrop-blur-md border-[0.5px] border-text-primary/10 rounded-[2rem] py-8 px-10 text-xl font-medium focus:outline-none focus:ring-8 focus:ring-text-primary/5 transition-all group-hover/input:bg-white/60"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <button className="bg-text-primary text-bg-primary px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all">
                      Navegar
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Tools Sapphire */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <QuickTool icon={<SearchCode className="w-6 h-6 text-blue-600" />} label="Análise de Dados" bg="bg-blue-600/10" />
                <QuickTool icon={<FileText className="w-6 h-6 text-amber-600" />} label="Resumo de Conteúdo" bg="bg-amber-600/10" />
                <QuickTool icon={<Brain className="w-6 h-6 text-purple-600" />} label="Insights Rápidos" bg="bg-purple-600/10" />
              </div>
            </div>
          </section>

          {/* Pilot Preview */}
          <section className="glass-card p-10 rounded-[3rem] border-[0.5px] border-text-primary/5">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-text-primary rounded-2xl flex items-center justify-center text-bg-primary shadow-2xl">
                  <Wind className="w-7 h-7" />
                </div>
                <div>
                    <h3 className="font-study font-bold text-2xl text-text-primary tracking-tight">Atennav Pilot</h3>
                    <p className="text-[10px] font-black text-text-auxiliary/40 uppercase tracking-[0.2em] mt-0.5">Mentor de Aprendizagem</p>
                </div>
              </div>
              <button 
                onClick={() => setShowChat(!showChat)}
                className="text-[10px] font-black uppercase tracking-widest text-text-primary bg-text-primary/5 px-6 py-3 rounded-full hover:bg-text-primary hover:text-bg-primary transition-all flex items-center gap-2"
              >
                {showChat ? "Fechar Navegador" : "Expandir Navegador"}
                <ChevronRight className={`w-4 h-4 transition-transform duration-500 ${showChat ? "rotate-90" : ""}`} />
              </button>
            </div>
            
            {showChat ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="h-[700px] border-[0.5px] border-text-primary/5 rounded-[2.5rem] overflow-hidden bg-bg-secondary/20 shadow-inner"
              >
                <AtennavChat batteryLevel={battery} planType={profile?.plan_type} />
              </motion.div>
            ) : (
                <div className="h-20 bg-text-primary/5 rounded-[1.5rem] flex items-center justify-center border border-dashed border-text-primary/10 opacity-40">
                    <p className="text-xs font-bold text-text-auxiliary">Clique em expandir para iniciar o chat</p>
                </div>
            )}
          </section>
        </div>

        {/* Sidebar Insights Elite */}
        <aside className="space-y-8">
          <div className="glass-card p-8 rounded-[3rem] border-[0.5px] border-text-primary/5">
            <div className="eyebrow mb-8 bg-blue-500/5 text-blue-600 border-blue-500/10">Próximo Trilho</div>
            <div className="space-y-6">
              <div className="p-8 rounded-[2.5rem] bg-text-primary text-bg-primary relative overflow-hidden group/target shadow-2xl">
                <div className="absolute -top-4 -right-4 p-8 opacity-10 group-hover/target:rotate-12 transition-transform">
                  <Zap className="w-24 h-24 fill-white" />
                </div>
                <p className="text-[10px] uppercase tracking-[0.3em] font-black text-bg-primary/60 mb-3">{autopilotTarget.urgencyLabel}</p>
                <h4 className="font-study font-bold text-2xl mb-4 leading-tight">{autopilotTarget.title}</h4>
                <p className="text-sm text-bg-primary/80 leading-relaxed mb-8 font-medium">{autopilotTarget.description}</p>
                <button className="w-full bg-white text-text-primary py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:-translate-y-1 transition-all active:scale-95">
                  Acionar Comando
                </button>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 rounded-[3rem] border-[0.5px] border-text-primary/5">
            <div className="eyebrow mb-6 bg-red-500/5 text-red-600 border-red-500/10">Estado Mental</div>
            <div className={`p-6 rounded-[2rem] text-sm leading-relaxed font-bold transition-all duration-500 ${
              isLowEnergy ? "bg-red-500 text-white shadow-xl shadow-red-500/20" : "bg-bg-secondary/50 text-text-auxiliary"
            }`}>
              {isLowEnergy 
                ? "Bateria baixa. Estreitamos o foco para reduzir a carga cognitiva. Foque apenas no Micro-learning agora."
                : "Energia em nível ótimo. Terreno fértil para tarefas de alta densidade cognitiva."
              }
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function QuickTool({ icon, label, bg }: { icon: any; label: string; bg: string }) {
  return (
    <button className="flex items-center gap-6 p-6 rounded-[2rem] bg-white/60 border-[0.5px] border-text-primary/5 hover:bg-white hover:shadow-2xl transition-all group text-left">
      <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
        {icon}
      </div>
      <span className="text-sm font-black text-text-primary uppercase tracking-tight">{label}</span>
    </button>
  );
}
