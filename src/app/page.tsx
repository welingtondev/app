"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Navigation, FileText, Compass, Zap, ArrowRight } from "lucide-react";

export default function LandingPage() {
  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" }
  };

  const stagger = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary selection:bg-accent/30 font-sans">
      {/* Header Minimalista */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-bg-primary/80 backdrop-blur-md border-b border-text-primary/5">
        <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center text-bg-primary shadow-lg shadow-accent/10">
              <Navigation className="w-6 h-6" />
            </div>
            <span className="text-2xl font-study font-bold tracking-tight">Atennav</span>
          </div>
          
          <Link 
            href="/auth/login" 
            className="text-text-primary/70 hover:text-text-primary font-medium transition-colors"
          >
            Entrar
          </Link>
        </nav>
      </header>

      <main className="pt-32 pb-20 overflow-hidden">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 mb-32">
          <motion.div 
            className="flex flex-col items-center text-center space-y-8"
            initial="initial"
            animate="animate"
            variants={stagger}
          >
            <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20">
              <Zap className="w-4 h-4 text-accent" />
              <span className="text-xs font-bold uppercase tracking-widest text-accent">Navegador de Atenção v1.0</span>
            </motion.div>

            <motion.h1 
              variants={fadeIn}
              className="text-5xl md:text-7xl font-study font-bold leading-tight max-w-4xl"
            >
              Navegue pela informação. <br />
              <span className="text-accent underline decoration-accent/20 underline-offset-8">Domine sua atenção.</span>
            </motion.h1>

            <motion.p 
              variants={fadeIn}
              className="text-xl md:text-2xl text-text-auxiliary max-w-2xl leading-relaxed"
            >
              Transforme documentos, imagens e pensamentos em clareza mental instantânea com o assistente universal de foco.
            </motion.p>

            <motion.div variants={fadeIn} className="pt-4">
              <Link 
                href="/auth/signup"
                className="group relative inline-flex items-center gap-3 bg-accent text-bg-primary px-8 py-5 rounded-2xl font-study font-bold text-lg shadow-xl shadow-accent/20 hover:shadow-2xl hover:shadow-accent/30 transition-all hover:-translate-y-1 active:translate-y-0"
              >
                Começar agora gratuitamente
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* O Método */}
        <section className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <motion.div 
              className="group p-8 rounded-3xl bg-bg-secondary/50 border border-text-primary/5 hover:border-accent/30 transition-all hover:bg-bg-secondary shadow-sm hover:shadow-md"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <div className="w-14 h-14 bg-bg-primary rounded-2xl flex items-center justify-center mb-6 shadow-soft group-hover:scale-110 transition-transform">
                <FileText className="w-7 h-7 text-accent" />
              </div>
              <h3 className="text-2xl font-study font-bold mb-4">Ingestão</h3>
              <p className="text-text-auxiliary leading-relaxed">
                Suba qualquer arquivo (Foto, PDF ou Vídeo). A IA processa o conteúdo instantaneamente.
              </p>
            </motion.div>

            <motion.div 
              className="group p-8 rounded-3xl bg-bg-secondary/50 border border-text-primary/5 hover:border-accent/30 transition-all hover:bg-bg-secondary shadow-sm hover:shadow-md"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <div className="w-14 h-14 bg-bg-primary rounded-2xl flex items-center justify-center mb-6 shadow-soft group-hover:scale-110 transition-transform">
                <Compass className="w-7 h-7 text-accent" />
              </div>
              <h3 className="text-2xl font-study font-bold mb-4">Navegação</h3>
              <p className="text-text-auxiliary leading-relaxed">
                A IA cria um trilho de estudo baseado na sua energia atual, priorizando o que importa.
              </p>
            </motion.div>

            <motion.div 
              className="group p-8 rounded-3xl bg-bg-secondary/50 border border-text-primary/5 hover:border-accent/30 transition-all hover:bg-bg-secondary shadow-sm hover:shadow-md"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <div className="w-14 h-14 bg-bg-primary rounded-2xl flex items-center justify-center mb-6 shadow-soft group-hover:scale-110 transition-transform">
                <Zap className="w-7 h-7 text-accent" />
              </div>
              <h3 className="text-2xl font-study font-bold mb-4">Foco Total</h3>
              <p className="text-text-auxiliary leading-relaxed">
                Interface limpa que elimina a paralisia de decisão. Você foca em uma micro-meta de cada vez.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Footer Minimalista */}
        <footer className="max-w-7xl mx-auto px-6 mt-32 pt-12 border-t border-text-primary/5 text-center">
          <p className="text-text-auxiliary/60 text-sm mb-4 font-sans">
            © 2026 Atennav. Projetado para mentes que buscam clareza.
          </p>
        </footer>
      </main>
    </div>
  );
}
