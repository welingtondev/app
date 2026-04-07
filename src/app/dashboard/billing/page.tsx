"use client";

import { useState } from "react";
import { Check, Crown, Zap, Sparkles, Star, Rocket, ShieldCheck, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

export default function BillingPage() {
  const [loading, setLoading] = useState<string | null>(null);

  const handleUpgrade = (plan: string) => {
    setLoading(plan);
    // Simulação de Upgrade com Dopamina (Confetti)
    setTimeout(() => {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2563EB', '#D4A24C', '#FFFFFF']
      });
      setLoading(null);
    }, 1500);
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-6 space-y-16">
      <header className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20">
          <Crown className="w-4 h-4 text-accent" />
          <span className="text-xs font-study font-bold uppercase tracking-widest text-accent text-study-bold">Plano de Alta Performance</span>
        </div>
        <h1 className="text-5xl font-study font-bold text-text-primary tracking-tight">
          Navegue sem <span className="text-accent underline decoration-accent/20 underline-offset-8">limites.</span>
        </h1>
        <p className="text-xl text-text-auxiliary max-w-2xl mx-auto leading-relaxed font-medium">
          Escolha a potência ideal para a sua rotina e recupere o domínio total sobre a sua atenção.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Card Free */}
        <section className="bg-white/40 backdrop-blur-md p-10 rounded-[3rem] border border-white/60 shadow-sm flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-study font-bold text-text-primary mb-2">Atennav Base</h2>
              <p className="text-sm text-text-auxiliary font-medium opacity-70 italic leading-relaxed">Para curiosos e organização básica do dia a dia.</p>
            </div>
            
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-study font-bold text-text-primary">R$ 0</span>
              <span className="text-sm text-text-auxiliary font-bold uppercase tracking-widest">/mês</span>
            </div>

            <ul className="space-y-4 pt-6 text-sm">
              <FeatureItem text="20 mensagens diárias (Assistente Pilot)" checked />
              <FeatureItem text="Análise de arquivos até 5MB" checked />
              <FeatureItem text="Histórico das últimas 5 conversas" checked />
              <FeatureItem text="Modo SOS (Pareto 80/20)" checked />
              <FeatureItem text="Suporte via comunidade" disabled />
            </ul>
          </div>

          <button className="w-full mt-10 py-5 rounded-2xl border border-text-primary/10 font-bold text-sm text-text-auxiliary opacity-50 cursor-not-allowed">
            Plano Atual
          </button>
        </section>

        {/* Card Pro (Destaque) */}
        <motion.section 
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          className="relative group p-1 bg-white/20 rounded-[3.1rem] overflow-hidden"
        >
          {/* Border Glow Animated */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-accent to-blue-600 animate-[pulse_3s_infinite] opacity-30 group-hover:opacity-50 transition-opacity" />
          
          <div className="relative h-full bg-white backdrop-blur-3xl p-10 rounded-[3rem] shadow-2xl flex flex-col justify-between">
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-study font-bold text-text-primary">Atennav Pro</h2>
                    <div className="bg-accent text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Mais Popular</div>
                </div>
                <p className="text-sm text-text-auxiliary font-medium opacity-80 italic leading-relaxed">Para quem domina a atenção e exige alta performance constante.</p>
              
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-study font-bold text-text-primary">R$ 47</span>
                <span className="text-sm text-text-auxiliary font-bold uppercase tracking-widest">/mês</span>
              </div>

              <ul className="space-y-4 pt-6 text-sm">
                <FeatureItem text="Mensagens Ilimitadas (Ultra Rápido)" checked isGold />
                <FeatureItem text="Análise de Arquivos Ilimitada (>50MB)" checked isGold />
                <FeatureItem text="Histórico Infinito (Memória Total)" checked isGold />
                <FeatureItem text="Análise Profunda & Mapas Mentais" checked isGold />
                <FeatureItem text="Conexão Fibra Neural (Baixa Latência)" checked isGold />
                <FeatureItem text="Suporte VIP & Comunidade Alfa" checked isGold />
              </ul>
            </div>

            <button 
                onClick={() => handleUpgrade('pro')}
                disabled={loading === 'pro'}
                className="w-full mt-10 bg-text-primary text-bg-primary py-5 rounded-2xl font-study font-bold text-lg shadow-2xl shadow-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 relative overflow-hidden group/btn"
            >
              {loading === 'pro' ? (
                <Rocket className="w-6 h-6 animate-bounce" />
              ) : (
                <>
                  <Rocket className="w-5 h-5 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                  Liberar Foco Ilimitado
                </>
              )}
            </button>
          </div>
        </motion.section>
      </div>

      <footer className="max-w-4xl mx-auto text-center pt-8 border-t border-text-primary/5">
        <p className="text-xs text-text-auxiliary font-medium opacity-50 flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4" /> Pagamento seguro via Stripe. Cancele quando quiser.
        </p>
      </footer>
    </div>
  );
}

function FeatureItem({ text, checked = false, disabled = false, isGold = false }: { text: string; checked?: boolean; disabled?: boolean; isGold?: boolean }) {
  return (
    <li className={`flex items-center gap-3 font-medium transition-all ${disabled ? 'opacity-20 grayscale' : 'opacity-80'} ${isGold ? 'text-text-primary' : 'text-text-auxiliary'}`}>
      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isGold ? 'bg-accent/10 border border-accent/20' : 'bg-bg-secondary'}`}>
        {checked ? <Check className={`w-3 h-3 ${isGold ? 'text-accent' : 'text-text-auxiliary'}`} /> : <Star className="w-3 h-3 opacity-20" />}
      </div>
      <span className={isGold ? 'bg-gradient-to-r from-text-primary to-accent bg-clip-text text-transparent' : ''}>{text}</span>
    </li>
  );
}
