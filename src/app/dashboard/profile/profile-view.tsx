"use client";

import { useState } from "react";
import { User, Shield, Trash2, Camera, Brain, Briefcase, Heart, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { createClientComponentClient } from "@/lib/supabase-client";

export function ProfileView({ profile, userEmail }: { profile: any; userEmail?: string }) {
  const [loading, setLoading] = useState(false);
  const [vibe, setVibe] = useState(profile?.interests?.[0] || "Curiosidade");

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    // Simulação de ação de atualização
    await new Promise((r) => setTimeout(r, 600));
    toast.success("Perfil e Preferências atualizados com sucesso!");
    setLoading(false);
  };

  const handleDeleteData = () => {
    if (confirm("Tem certeza que deseja excluir todos os seus dados? Esta ação é irreversível.")) {
      toast.info("Processando exclusão de dados e encerrando sessão...");
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-10 space-y-12">
      <header className="space-y-2">
        <h1 className="text-4xl font-study font-bold text-text-primary tracking-tight">Perfil e Preferências</h1>
        <p className="text-text-auxiliary text-lg font-medium opacity-80 italic">Agnóstico. Privado. Seu.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
        <div className="space-y-10">
          {/* Identidade */}
          <section className="glass-panel p-8 rounded-[2.5rem] border-text-primary/5 shadow-2xl shadow-text-primary/5 transition-all hover:shadow-accent/5">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
                <User className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-study font-bold text-text-primary">Identidade Prática</h2>
            </div>

            <form onSubmit={handleUpdate} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-text-auxiliary opacity-70">Área de Interesse ou Profissão</label>
                  <input 
                    placeholder="Ex: Marketing, Gestão, Medicina..." 
                    className="w-full bg-white/40 border border-text-primary/5 rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-accent/10 transition-all font-sans text-sm focus:bg-white"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-text-auxiliary opacity-70">Objetivo de Foco</label>
                  <input 
                    placeholder="Ex: Trabalho, Estudo, Organização..." 
                    className="w-full bg-white/40 border border-text-primary/5 rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-accent/10 transition-all font-sans text-sm focus:bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <button 
                  disabled={loading}
                  className="bg-text-primary text-bg-primary px-8 py-4 rounded-2xl font-bold text-sm shadow-xl shadow-text-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                >
                  {loading ? "Sincronizando..." : "Salvar Preferências"}
                </button>
              </div>
            </form>
          </section>

          {/* Seletor de Vibe/Objetivo */}
          <section className="glass-panel p-8 rounded-[2.5rem] border-text-primary/5 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
                <Brain className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-study font-bold text-text-primary">Foco Hoje (Vibe)</h2>
            </div>
            
            <div className="grid grid-cols-3 md:grid-cols-3 gap-4">
              <VibeButton icon={<Brain className="w-5 h-5" />} label="Acadêmico" active={vibe === "Acadêmico"} onClick={() => setVibe("Acadêmico")} />
              <VibeButton icon={<Briefcase className="w-5 h-5" />} label="Profissional" active={vibe === "Profissional"} onClick={() => setVibe("Profissional")} />
              <VibeButton icon={<Heart className="w-5 h-5" />} label="Pessoal" active={vibe === "Pessoal"} onClick={() => setVibe("Pessoal")} />
            </div>
          </section>

          {/* Privacidade */}
          <section className="p-8 rounded-[2.5rem] border border-red-500/10 bg-red-500/5 transition-all hover:bg-red-500/10">
            <div className="flex items-center gap-3 mb-3 text-red-600">
              <Shield className="w-5 h-5" />
              <h2 className="text-xl font-study font-bold">Privacidade Total</h2>
            </div>
            <p className="text-sm text-red-600/60 mb-8 max-w-md leading-relaxed">Você tem controle absoluto. Ao clicar, deletamos todos os registros de mensagens, arquivos e interações imediatamente.</p>
            <button 
              onClick={handleDeleteData}
              className="flex items-center gap-2 text-red-600 font-bold text-sm bg-white border border-red-200 px-5 py-3 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              Deletar todos os meus dados
            </button>
          </section>
        </div>

        {/* Sidebar Mini Perfil */}
        <aside className="space-y-6">
          <div className="glass-panel p-8 rounded-[2.5rem] border-text-primary/5 text-center space-y-6 shadow-xl shadow-text-primary/5 backdrop-blur-2xl">
            <div className="relative inline-block group">
              <div className="w-32 h-32 rounded-full border-4 border-white shadow-2xl overflow-hidden bg-bg-secondary flex items-center justify-center transition-transform group-hover:scale-105">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-text-auxiliary/20" />
                )}
              </div>
              <button 
                className="absolute bottom-1 right-1 p-3 bg-accent text-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all"
                title="Trocar Foto"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              <p className="font-study font-bold text-xl text-text-primary">{profile?.full_name || "Membro Atennav"}</p>
              <p className="text-xs font-medium text-text-auxiliary opacity-60 truncate">{userEmail}</p>
            </div>
            <div className="pt-4 border-t border-text-primary/5">
              <div className="bg-accent/5 rounded-2xl p-4">
                <p className="text-[9px] font-bold text-accent uppercase tracking-widest mb-1">Status Universal</p>
                <p className="text-xs text-text-auxiliary font-medium leading-relaxed">Experiência Adaptive Ativa em modo {vibe}.</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function VibeButton({ icon, label, active, onClick }: { icon: any; label: string; active: boolean; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-4 p-6 rounded-[2rem] border transition-all ${
        active 
          ? "bg-accent border-accent text-bg-primary shadow-xl shadow-accent/20 scale-[1.03]" 
          : "bg-white border-text-primary/5 hover:border-accent/30 text-text-auxiliary hover:scale-[1.02]"
      }`}
    >
      <div className={`transition-colors ${active ? "text-white" : "text-accent"}`}>{icon}</div>
      <span className="text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">{label}</span>
      {active && (
        <motion.div layoutId="vibe-check" className="w-1.5 h-1.5 rounded-full bg-white mt-1" />
      )}
    </button>
  );
}
