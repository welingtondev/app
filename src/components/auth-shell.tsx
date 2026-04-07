import type { ReactNode } from "react";
import Link from "next/link";
import { Navigation, Sparkles, Brain, Zap, Target } from "lucide-react";
import { motion } from "framer-motion";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg-primary selection:bg-accent/30 font-sans flex items-center justify-center p-6 md:p-12 overflow-hidden">
      {/* Background Decor */}
      <div className="fixed top-[-10%] right-[-10%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-[1fr_500px] gap-8 bg-white/40 backdrop-blur-2xl border border-white/60 rounded-[3rem] shadow-2xl shadow-text-primary/5 overflow-hidden"
      >
        {/* Left Side: Brand & Visuals */}
        <section className="hidden lg:flex flex-col justify-between p-16 bg-white/20">
          <div className="space-y-8">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 bg-text-primary rounded-2xl flex items-center justify-center text-bg-primary shadow-lg group-hover:scale-105 transition-transform">
                <Navigation className="w-6 h-6" />
              </div>
              <span className="text-3xl font-study font-bold text-text-primary tracking-tight">Atennav</span>
            </Link>

            <div className="space-y-6">
              <h1 className="text-5xl font-study font-bold text-text-primary leading-tight">
                Recupere seu <span className="text-accent">foco.</span> <br />
                Domine sua atenção.
              </h1>
              <p className="text-lg text-text-auxiliary leading-relaxed max-w-md font-medium opacity-80">
                O único navegador de atenção que transforma o caos da informação em clareza absoluta.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-8">
              <Highlight icon={<Brain className="w-5 h-5 text-purple-500" />}>
                Análise Multimodal Inteligente
              </Highlight>
              <Highlight icon={<Target className="w-5 h-5 text-blue-500" />}>
                Foco em Micro-metas
              </Highlight>
              <Highlight icon={<Zap className="w-5 h-5 text-amber-500" />}>
                Interface Zero Distração
              </Highlight>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-auxiliary opacity-40">
            <Sparkles className="w-4 h-4" />
            <span>Versão 1.0 Universal</span>
          </div>
        </section>

        {/* Right Side: Form */}
        <section className="p-8 md:p-16 flex flex-col justify-center bg-white/60">
          <div className="w-full max-w-sm mx-auto">
            <div className="mb-10 text-center lg:text-left">
              <h2 className="text-4xl font-study font-bold text-text-primary tracking-tight mb-3">{title}</h2>
              <p className="text-sm font-medium text-text-auxiliary leading-relaxed opacity-80">{subtitle}</p>
            </div>

            {children}

            <div className="mt-10 text-center text-sm font-medium text-text-auxiliary">
              {footer}
            </div>
          </div>
        </section>
      </motion.div>
    </div>
  );
}

function Highlight({ children, icon }: { children: ReactNode; icon: ReactNode }) {
  return (
    <div className="flex items-center gap-4 bg-white/40 p-5 rounded-3xl border border-white/60 shadow-sm">
      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-inner">
        {icon}
      </div>
      <span className="text-sm font-bold text-text-primary opacity-80 italic">
        {children}
      </span>
    </div>
  );
}
