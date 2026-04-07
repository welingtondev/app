"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Book, MessageSquare, User, LogOut, Sparkles, CreditCard, Zap, Crown, Plus, Search, Navigation } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "@/actions";
import { useState, useEffect, type ReactNode } from "react";

const NAV_ITEMS = [
  { href: "/dashboard", icon: Home, label: "Início" },
  { href: "/library", icon: Book, label: "Arquivos" },
  { href: "/chat", icon: MessageSquare, label: "Piloto" },
  { href: "/dashboard/billing", icon: CreditCard, label: "PRO" },
  { href: "/dashboard/profile", icon: User, label: "Perfil" },
];

export function MinimalAppShell({ 
  children, 
  userEmail, 
  planType = 'free',
  messageCount = 15,
  messageLimit = 20
}: { 
  children: ReactNode; 
  userEmail?: string;
  planType?: 'free' | 'pro' | 'premium';
  messageCount?: number;
  messageLimit?: number;
}) {
  const pathname = usePathname();
  const [isFABOpen, setIsFABOpen] = useState(false);
  const isPro = planType !== 'free';
  const energyPercent = (messageCount / messageLimit) * 100;

  // Atalhos de Teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        alert("Comando: Buscar Foco (Simulado)");
      }
      if (e.key === 'Escape') setIsFABOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary selection:bg-accent/30 font-sans flex flex-col md:flex-row overflow-x-hidden">
      
      {/* 🖥️ Sidebar (Desktop Only) */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-24 bg-white/40 backdrop-blur-2xl border-r border-text-primary/5 flex-col items-center py-10 z-50">
        <Link href="/dashboard" className="mb-12">
          <div className="w-12 h-12 bg-text-primary rounded-2xl flex items-center justify-center text-bg-primary shadow-lg shadow-text-primary/10 hover:scale-110 transition-transform relative group">
            <Navigation className="w-6 h-6" />
            {isPro && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-accent rounded-full border-2 border-white flex items-center justify-center">
                <Crown className="w-2 h-2 text-white fill-white" />
              </div>
            )}
          </div>
        </Link>

        {!isPro && (
          <div className="mb-8 flex flex-col items-center gap-1">
            <div className="w-1.5 h-16 bg-text-primary/5 rounded-full overflow-hidden relative">
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: `${energyPercent}%` }}
                className="absolute bottom-0 left-0 right-0 bg-blue-500 shadow-[0_0_8px_rgba(37,99,235,0.3)]"
              />
            </div>
            <Zap className="w-3 h-3 text-text-auxiliary opacity-30" />
          </div>
        )}

        <nav className="flex-1 flex flex-col gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className="relative group interactive-touch">
                <div className={`p-4 rounded-2xl transition-all relative z-10 ${
                  isActive ? "text-accent bg-accent/10" : "text-text-auxiliary hover:text-text-primary hover:bg-bg-secondary"
                }`}>
                  <item.icon className="w-6 h-6" />
                </div>
                {isActive && (
                  <motion.div layoutId="active-pill" className="absolute inset-0 bg-accent/5 rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.1)]" />
                )}
                <div className="absolute left-20 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-text-primary text-bg-primary text-[10px] font-bold uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-6 items-center">
          <Link href="/dashboard/profile" className="relative group interactive-touch">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border p-0.5 overflow-hidden transition-all group-hover:scale-110 ${
              isPro ? 'border-accent shadow-lg shadow-accent/20 bg-gradient-to-br from-blue-600 via-accent to-silver' : 'border-text-primary/10 bg-white/40'
            }`}>
              <User className={`w-6 h-6 ${isPro ? 'text-white' : 'text-text-auxiliary'}`} />
            </div>
          </Link>
          
          <form action={signOut}>
            <button className="interactive-touch p-4 rounded-2xl text-text-auxiliary hover:text-red-500 hover:bg-red-50 transition-all">
              <LogOut className="w-6 h-6" />
            </button>
          </form>
        </div>
      </aside>

      {/* 📱 Bottom Bar (Mobile Only) */}
      <nav className="md:hidden fixed bottom-6 left-6 right-6 h-20 bg-white/60 backdrop-blur-3xl border border-white/60 rounded-[2.5rem] flex items-center justify-around px-4 z-[100] shadow-2xl shadow-text-primary/10">
        {NAV_ITEMS.slice(0, 4).map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className="relative flex flex-col items-center gap-1 interactive-touch">
              <div className={`p-3 rounded-xl transition-all ${isActive ? "text-accent bg-accent/10 scale-110" : "text-text-auxiliary"}`}>
                <item.icon className="w-6 h-6" />
              </div>
              {isActive && <motion.div layoutId="active-dot-mb" className="w-1 h-1 bg-accent rounded-full absolute -bottom-1" />}
            </Link>
          );
        })}
      </nav>

      {/* 🚀 Floating Action Button (FAB) */}
      <div className="fab group">
        <AnimatePresence>
          {isFABOpen && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="absolute bottom-20 right-0 flex flex-col gap-4 items-end"
            >
              <FABItem label="Nova Missão" icon={<Zap className="w-5 h-5" />} onClick={() => {}} />
              <FABItem label="Subir Arquivo" icon={<Plus className="w-5 h-5" />} onClick={() => {}} />
              <FABItem label="Brainstorm AI" icon={<Sparkles className="w-5 h-5" />} onClick={() => {}} />
            </motion.div>
          )}
        </AnimatePresence>
        <button 
          onClick={() => setIsFABOpen(!isFABOpen)}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-95 ${
            isFABOpen ? "bg-red-500 text-white rotate-45 shadow-red-500/20" : "bg-text-primary text-bg-primary shadow-text-primary/20"
          }`}
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-24 p-6 md:p-12 mb-24 md:mb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.02, y: -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-6xl mx-auto"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function FABItem({ label, icon, onClick }: { label: string; icon: any; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex items-center gap-3 bg-white/80 backdrop-blur-xl border border-white/60 p-4 rounded-2xl shadow-xl hover:bg-white hover:scale-105 transition-all text-text-primary"
    >
      <span className="text-xs font-bold uppercase tracking-widest opacity-60">{label}</span>
      <div className="w-10 h-10 bg-bg-secondary rounded-xl flex items-center justify-center">
        {icon}
      </div>
    </button>
  );
}
