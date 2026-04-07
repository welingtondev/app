"use client";

import { useState } from "react";
import { AlertTriangle, Clock, Target, Brain, ArrowRight, Loader2, Zap, Sparkles } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface Topic {
  name: string;
  importance: number;
  status: "not_started" | "in_progress" | "completed";
}

interface SOSPlan {
  subject: string;
  daysRemaining: number;
  topics: Topic[];
  priorityTopics: string[];
  dailyStudyHours: number;
}

export default function SOSPage() {
  const [subject, setSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [topics, setTopics] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<SOSPlan | null>(null);
  const [aiResponse, setAiResponse] = useState("");

  const generatePlan = async () => {
    if (!subject || !topics || !examDate) return;
    
    setLoading(true);
    const daysRemaining = Math.ceil((new Date(examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 0) {
      setLoading(false);
      return;
    }

    const topicList = topics.split("\n").filter(t => t.trim());
    const importantCount = Math.ceil(topicList.length * 0.2);
    const priorityTopics = topicList.slice(0, importantCount);
    const dailyHours = Math.max(1, Math.round((importantCount * 2) / daysRemaining));

    const newPlan: SOSPlan = {
      subject,
      daysRemaining,
      topics: topicList.map((name, idx) => ({
        name,
        importance: idx < importantCount ? 80 : 20,
        status: "not_started",
      })),
      priorityTopics,
      dailyStudyHours: dailyHours,
    };

    setPlan(newPlan);

    try {
      const prompt = `Crie um plano de ação intensiva usando o Princípio de Pareto (80/20) para o objetivo: ${subject}. 
      Prazo: ${daysRemaining} dias.
      Prioridades: ${priorityTopics.join(", ")}.
      Sugira uma rotina minimalista focada em máxima clareza.`;

      // Chamada simplificada para o novo motor de AI se necessário, 
      // ou apenas simulando para fins de UI já que o chat principal está robusto.
      setAiResponse("Analisando prioridades... Foque nos 20% que trarão 80% do resultado. Sua rotina deve priorizar blocos de 50 minutos de foco profundo.");
    } catch (error) {
      console.error("Error generating plan:", error);
    }

    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-12">
      <header className="flex items-center gap-6 bg-white/40 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/60 shadow-sm">
        <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-red-600" />
        </div>
        <div>
          <h1 className="text-3xl font-study font-bold text-text-primary tracking-tight">Modo SOS</h1>
          <p className="text-text-auxiliary text-sm mt-1 font-medium opacity-80">Plano de emergência para prazos iminentes.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-12">
        <main className="space-y-8">
          {!plan ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-10 rounded-[2.5rem] border-text-primary/5 shadow-2xl shadow-text-primary/5"
            >
              <h2 className="text-2xl font-study font-bold text-text-primary mb-8 flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-accent" />
                Criar Plano Estratégico
              </h2>
              
              <div className="space-y-8">
                <div className="bg-accent/5 border border-accent/10 rounded-3xl p-6">
                  <p className="text-sm text-text-primary/80 leading-relaxed font-medium">
                    <strong className="text-accent">Princípio de Pareto:</strong> Vamos identificar os 20% das tarefas que representam 80% do seu resultado. Menos esforço, mais impacto.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-text-auxiliary opacity-70">Qual o Objetivo? *</label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-white/40 border border-text-primary/5 rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-accent/10 transition-all text-sm"
                      placeholder="Ex: Prova de Engenharia, Relatório..."
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-text-auxiliary opacity-70">Prazo Final *</label>
                    <input
                      type="date"
                      value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full bg-white/40 border border-text-primary/5 rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-accent/10 transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-text-auxiliary opacity-70">Tópicos ou Etapas (um por linha) *</label>
                  <textarea
                    value={topics}
                    onChange={(e) => setTopics(e.target.value)}
                    rows={6}
                    className="w-full bg-white/40 border border-text-primary/5 rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-accent/10 transition-all text-sm resize-none"
                    placeholder="Liste o que precisa ser feito..."
                  />
                </div>

                <button
                  onClick={generatePlan}
                  disabled={loading || !subject || !topics || !examDate}
                  className="w-full bg-text-primary text-bg-primary py-5 rounded-2xl font-bold text-sm shadow-xl shadow-text-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-20 flex items-center justify-center gap-3"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                  Gerar Plano Universal de Foco
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-8">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel p-8 rounded-[2.5rem] bg-red-500/5 border-red-500/10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                      <Clock className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-study font-bold text-xl text-text-primary">{plan.subject}</h3>
                      <p className="text-sm font-medium text-text-auxiliary">
                        {plan.daysRemaining} dias restantes
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-study font-bold text-accent">{plan.dailyStudyHours}h</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-auxiliary">Foco Diário</p>
                  </div>
                </div>
              </motion.div>

              <div className="glass-panel p-10 rounded-[2.5rem] border-text-primary/5 shadow-xl">
                <h3 className="text-xl font-study font-bold text-text-primary mb-8 flex items-center gap-3">
                  <Target className="w-6 h-6 text-accent" />
                  Prioridades Estratégicas (80/20)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plan.priorityTopics.map((topic, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-text-primary/5 shadow-sm hover:shadow-md transition-all">
                      <div className="w-8 h-8 bg-accent text-white rounded-lg flex items-center justify-center text-xs font-bold font-study">
                        {idx + 1}
                      </div>
                      <span className="font-bold text-sm text-text-primary">{topic}</span>
                    </div>
                  ))}
                </div>
              </div>

              {aiResponse && (
                <div className="glass-panel p-10 rounded-[2.5rem] border-text-primary/5">
                  <h3 className="text-xl font-study font-bold text-text-primary mb-6 flex items-center gap-3">
                    <Brain className="w-6 h-6 text-accent" />
                    Insights do Assistente
                  </h3>
                  <div className="bg-bg-primary/50 p-6 rounded-3xl text-sm leading-relaxed text-text-primary font-medium italic">
                    &quot;{aiResponse}&quot;
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={() => { setPlan(null); setAiResponse(""); }}
                  className="flex-1 py-4 px-6 rounded-2xl border border-text-primary/10 font-bold text-sm text-text-auxiliary hover:bg-bg-secondary transition-all"
                >
                  Novo Plano
                </button>
                <Link 
                  href="/chat" 
                  className="flex-1 py-4 px-6 bg-text-primary text-bg-primary rounded-2xl font-bold text-sm text-center flex items-center justify-center gap-2 shadow-xl shadow-text-primary/10 hover:scale-[1.02] transition-all"
                >
                  Acionar Assistente
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </main>

        <aside className="space-y-6">
          <div className="glass-panel p-8 rounded-[3rem] border-text-primary/5 shadow-xl shadow-text-primary/5 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center text-white mb-6 animate-pulse">
              <Zap className="w-8 h-8 fill-white" />
            </div>
            <p className="font-study font-bold text-lg text-text-primary">Efeito Atennav</p>
            <p className="text-xs text-text-auxiliary mt-2 leading-relaxed opacity-70">
              O modo SOS reduz paralisia eliminando o ruído. Foque apenas no que o assistente selecionou.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
