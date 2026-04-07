"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, User, Bot, Loader2, Paperclip, X, FileText, ImageIcon, Crown, Target, Smile, Frown, Meh, Sun, Moon, Lightbulb, Navigation, Globe, Search, ChevronDown } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { FileUpload } from "./FileUpload";
import confetti from "canvas-confetti";

interface Attachment {
  name: string;
  url: string;
  type: string;
}

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

const MOODS = [
  { icon: <Sun className="w-3.5 h-3.5" />, label: "Focado", color: "text-blue-500" },
  { icon: <Smile className="w-3.5 h-3.5" />, label: "Bem", color: "text-green-500" },
  { icon: <Meh className="w-3.5 h-3.5" />, label: "Cansado", color: "text-amber-500" },
  { icon: <Frown className="w-3.5 h-3.5" />, label: "Frustrado", color: "text-red-500" },
  { icon: <Moon className="w-3.5 h-3.5" />, label: "Ansioso", color: "text-purple-500" },
];

export function AtennavChat({ planType = 'free', batteryLevel = 3 }: { planType?: 'free' | 'pro' | 'premium', batteryLevel?: number }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentMood, setCurrentMood] = useState(MOODS[1]);
  const [showMoods, setShowMoods] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isPro = planType !== 'free';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const sendMessage = async (customMessage?: string) => {
    const textToSend = customMessage || input;
    if ((!textToSend.trim() && attachments.length === 0) || isLoading) return;

    const userMessage: Message = { role: "user", content: textToSend };
    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);
    setInput("");
    const currentAttachments = [...attachments];
    setAttachments([]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: currentMessages,
          mood: currentMood.label,
          battery: batteryLevel
        }),
      });

      const data = await response.json();
      if (data.error) {
        toast.error(data.error);
        return;
      }

      if (data.content?.toLowerCase().includes("parabéns")) {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.8 } });
      }

      setMessages([...currentMessages, data]);
    } catch (error) {
      toast.error("Piloto fora de órbita. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white/40 backdrop-blur-3xl rounded-[2.5rem] overflow-hidden border-[0.5px] border-text-primary/10 transition-all duration-700 shadow-2xl">
      {/* Dynamic Header */}
      <div className="px-8 py-5 flex items-center justify-between border-b-[0.5px] border-text-primary/5 bg-white/20">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-text-primary rounded-xl flex items-center justify-center text-bg-primary shadow-xl shrink-0">
                <Navigation className="w-5 h-5 rotate-45" />
            </div>
            <div>
                <h2 className="font-study font-bold text-base tracking-tight text-text-primary flex items-center gap-2">
                    Atennav Pilot V3
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[9px] font-black text-text-auxiliary/40 uppercase tracking-[0.2em]">Sócio de Inteligência</span>
                </div>
            </div>
        </div>

        <div className="relative">
            <button 
                onClick={() => setShowMoods(!showMoods)}
                className="flex items-center gap-2 bg-text-primary/5 hover:bg-text-primary/10 px-4 py-2 rounded-xl border border-text-primary/5 transition-all"
            >
                <span className="text-xs font-bold text-text-primary">{currentMood.label}</span>
                <ChevronDown className={`w-3 h-3 text-text-auxiliary transition-transform ${showMoods ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {showMoods && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 top-full mt-2 w-40 bg-white shadow-2xl rounded-2xl border-[0.5px] border-text-primary/10 p-2 z-50 backdrop-blur-3xl"
                    >
                        {MOODS.map(m => (
                            <button 
                                key={m.label}
                                onClick={() => { setCurrentMood(m); setShowMoods(false); }}
                                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-bg-secondary rounded-xl transition-all text-xs font-bold text-text-auxiliary hover:text-text-primary"
                            >
                                {m.icon} {m.label}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
      </div>

      {/* Modern Feed */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-8 py-10 space-y-10 scroll-smooth">
        {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                <Search className="w-12 h-12 mb-6 text-text-auxiliary/20" />
                <h3 className="font-study font-bold text-2xl text-text-primary">Inicie sua Navegação</h3>
                <p className="text-sm max-w-[280px] mt-2 font-medium">Pesquisas com Grounding e IA personalizada para UFBA e Engenharia.</p>
            </div>
        )}

        {messages.map((m, i) => (
            <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-start gap-4 ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}
            >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-lg text-xs font-black ${
                    m.role === "user" ? "bg-bg-secondary text-text-auxiliary" : "bg-text-primary text-bg-primary"
                }`}>
                    {m.role === "user" ? "W" : "P"}
                </div>
                <div className={`max-w-[75%] ${m.role === "user" ? "bg-white/90 shadow-2xl shadow-text-primary/5 rounded-[2rem] rounded-tr-none px-6 py-5" : ""}`}>
                    {m.role === "assistant" ? (
                        <div className="prose prose-sm prose-slate font-sans max-w-none prose-p:leading-relaxed prose-p:text-text-primary/80 prose-strong:text-text-primary">
                            <ReactMarkdown>{m.content}</ReactMarkdown>
                        </div>
                    ) : (
                        <p className="text-sm font-medium text-text-primary">{m.content}</p>
                    )}

                    {m.role === "assistant" && i === messages.length - 1 && (
                        <div className="flex flex-wrap gap-2 mt-6">
                            <ActionButton label="Me Desafie" onClick={() => sendMessage("Me faça um desafio rápido.")} />
                            <ActionButton label="Explique mais simples" onClick={() => sendMessage("Explique como se eu tivesse 5 anos.")} />
                        </div>
                    )}
                </div>
            </motion.div>
        ))}

        {isLoading && (
            <div className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl bg-text-primary flex items-center justify-center text-bg-primary animate-pulse">
                    <Loader2 className="w-5 h-5 animate-spin" />
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-text-auxiliary animate-pulse">Navigando...</span>
                    <Globe className="w-3 h-3 text-blue-500 animate-bounce" />
                </div>
            </div>
        )}
      </div>

      {/* Input de Comando Zero-Distraction */}
      <div className="p-8 pt-4">
        <AnimatePresence>
          {showUpload && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mb-6 overflow-hidden">
                <FileUpload onUploadComplete={(a) => { setAttachments([...attachments, a]); setShowUpload(false); }} isPro={isPro} />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-end gap-3 bg-white/60 backdrop-blur-2xl p-4 rounded-3xl border border-text-primary/5 focus-within:border-text-primary/10 shadow-xl transition-all">
          <button 
            onClick={() => setShowUpload(!showUpload)}
            className="p-4 rounded-2xl hover:bg-text-primary/5 text-text-auxiliary transition-all"
          >
            <Paperclip className={`w-6 h-6 transition-transform ${showUpload ? "rotate-45" : ""}`} />
          </button>
          
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder={batteryLevel <= 2 ? "Wellington, como ser direto?" : "Qual é o seu foco?"}
            className="flex-1 bg-transparent border-none focus:ring-0 resize-none font-sans text-base py-3 scrollbar-hide min-h-[48px]"
            rows={1}
          />

          <button
            onClick={() => sendMessage()}
            disabled={(!input.trim() && attachments.length === 0) || isLoading}
            className="bg-text-primary text-bg-primary p-4 rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-30"
          >
            <Send className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}

function ActionButton({ label, onClick }: { label: string, onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className="bg-text-primary/5 hover:bg-text-primary text-text-auxiliary hover:text-bg-primary px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-text-primary/5 shadow-sm"
        >
            {label}
        </button>
    );
}
