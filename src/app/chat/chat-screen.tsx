"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BrainCircuit,
  Loader2,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { chatWithAI } from "@/actions";
import { createClient } from "@/utils/supabase/client";

interface Message {
  role: "user" | "model";
  content: string;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  "Minha bateria hoje está 3/10. Me dá uma missão de 10 minutos.",
  "Me explica esse conteúdo com uma analogia simples e sem enrolação.",
  "Atue como cobrador gentil e diga exatamente o que estudar agora.",
  "Me faça uma pergunta no estilo Feynman para validar se eu entendi.",
];

const DEFAULT_WELCOME: Message[] = [
  {
    role: "model",
    content:
      "Como está sua bateria hoje, de 1 a 10? Se estiver baixa, eu monto um sprint curto para te destravar.",
    timestamp: new Date(),
  },
];

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [userInterests, setUserInterests] = useState<string[]>([]);
  const [fullName, setFullName] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    const loadHistory = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [{ data: conversation }, { data: profile }] = await Promise.all([
        supabase
          .from("tutor_conversations")
          .select("messages")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single(),
        supabase
          .from("profiles")
          .select("interests, full_name")
          .eq("id", user.id)
          .single(),
      ]);

      if (conversation?.messages?.length) {
        const history = conversation.messages.map((message: { role: string; content: string }) => ({
          role: message.role as "user" | "model",
          content: message.content,
          timestamp: new Date(),
        }));
        setMessages(history);
      } else {
        setMessages(DEFAULT_WELCOME);
      }

      if (profile?.interests) {
        setUserInterests(profile.interests);
      }

      if (profile?.full_name) {
        setFullName(profile.full_name.split(" ")[0]);
      }
    };

    loadHistory();
  }, [supabase]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const saveConversation = async (newMessages: Message[]) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const messagesToSave = newMessages.map((message) => ({
      role: message.role,
      content: message.content,
    }));

    await supabase.from("tutor_conversations").upsert(
      {
        user_id: user.id,
        messages: messagesToSave,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id",
      },
    );
  };

  const handleSend = async (messageText?: string) => {
    const content = (messageText ?? input).trim();
    if (!content || loading) return;

    const userMessage: Message = {
      role: "user",
      content,
      timestamp: new Date(),
    };

    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);
    setInput("");
    setLoading(true);

    try {
      const history = messages.map((message) => ({
        role: message.role,
        content: message.content,
      }));

      const response = await chatWithAI(userMessage.content, userInterests, history);

      const aiMessage: Message = {
        role: "model",
        content: response,
        timestamp: new Date(),
      };

      const updatedMessages = [...currentMessages, aiMessage];
      setMessages(updatedMessages);
      await saveConversation(updatedMessages);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((previous) => [
        ...previous,
        {
          role: "model",
          content: "Tive um problema para responder agora. Tente mais uma vez em alguns segundos.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    setMessages(DEFAULT_WELCOME);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await supabase.from("tutor_conversations").delete().eq("user_id", user.id);
    }
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[0.72fr_1.28fr]">
      <aside className="space-y-5">
        <div className="mission-card">
          <p className="eyebrow mb-3">Tutor Amigo e Cobrador</p>
          <h1 className="text-3xl font-semibold text-text-primary">
            {fullName ? `${fullName}, travou? Me chama antes de desistir.` : "Travou? Me chama antes de desistir."}
          </h1>
          <p className="mt-3 text-sm leading-7 text-text-auxiliary">
            Eu transformo dúvida em linguagem simples, puxo check-in de energia e devolvo um próximo passo pequeno o bastante para começar agora.
          </p>
          <div className="mt-5 rounded-[1.5rem] bg-white/80 p-4">
            <p className="text-sm font-medium text-text-primary">Sempre disponível para:</p>
            <div className="mt-3 grid gap-3">
              <PromptPill text="Explicar leitura densa com analogias rápidas" />
              <PromptPill text="Sugerir missão curta quando sua bateria estiver baixa" />
              <PromptPill text="Aplicar Feynman no fim de um sprint" />
            </div>
          </div>
        </div>

        <div className="mission-card">
          <div className="flex items-center gap-3">
            <MessageSquarePlus className="h-5 w-5 text-accent" />
            <h2 className="text-lg font-semibold text-text-primary">Dúvida em 1 clique</h2>
          </div>
          <div className="mt-4 grid gap-3">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="rounded-[1.3rem] border border-mission-border/18 bg-white/80 px-4 py-4 text-left text-sm leading-6 text-text-primary hover:border-accent/40 hover:bg-[#fffaf0]"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="mission-card">
          <div className="flex items-center gap-3">
            <BrainCircuit className="h-5 w-5 text-accent" />
            <h2 className="text-lg font-semibold text-text-primary">Fechamento Feynman</h2>
          </div>
          <p className="mt-3 text-sm leading-6 text-text-auxiliary">
            Quando terminar um bloco, me peça: “me testa como se eu tivesse 10 anos”. Eu vou reduzir a explicação ao essencial e apontar onde sua compreensão ainda quebra.
          </p>
          <Link href="/dashboard" className="mt-4 inline-flex text-sm font-medium text-accent hover:underline">
            Voltar para o controle de missão
          </Link>
        </div>
      </aside>

      <section className="mission-card flex min-h-[75vh] flex-col">
        <header className="flex flex-col gap-4 border-b border-mission-border/12 pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-text-primary">
              <Sparkles className="h-5 w-5 text-accent" />
              <h2 className="text-2xl font-semibold">Chat persistente</h2>
            </div>
            <p className="mt-2 text-sm text-text-auxiliary">
              Contexto salvo entre sessões para o tutor não te tratar como se fosse o primeiro dia.
            </p>
          </div>

          {messages.length > DEFAULT_WELCOME.length && (
            <button
              type="button"
              onClick={handleClear}
              className="btn-secondary self-start text-sm md:self-auto"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Limpar conversa
            </button>
          )}
        </header>

        <div className="mt-5 flex-1 space-y-4 overflow-auto rounded-[1.75rem] bg-[linear-gradient(180deg,rgba(234,241,246,0.65),rgba(255,253,248,0.82))] p-4 md:p-5">
          {messages.map((message, index) => (
            <div
              key={`${message.timestamp.toISOString()}-${index}`}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`flex max-w-[90%] gap-3 ${
                  message.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-2xl ${
                    message.role === "model" ? "bg-accent" : "bg-xp-bar"
                  }`}
                >
                  {message.role === "model" ? (
                    <Sparkles className="h-4 w-4 text-white" />
                  ) : (
                    <User className="h-4 w-4 text-white" />
                  )}
                </div>
                <div className={message.role === "model" ? "chat-bubble-ai" : "chat-bubble-user"}>
                  <p className="whitespace-pre-wrap text-sm leading-7">{message.content}</p>
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="flex gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-accent">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <div className="chat-bubble-ai flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Pensando no próximo passo...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="mt-5 rounded-[1.5rem] border border-mission-border/18 bg-white/80 p-4">
          <div className="flex flex-col gap-3 md:flex-row">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void handleSend();
                }
              }}
              rows={3}
              placeholder="Ex.: não consigo começar bioquímica, me dá um sprint de 15 minutos"
              className="min-h-[88px] flex-1 resize-none rounded-[1.2rem] border border-mission-border/20 bg-bg-primary/70 px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-auxiliary/75 focus:border-accent"
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="btn-primary self-end md:h-auto"
            >
              <Send className="mr-2 h-4 w-4" />
              Enviar
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function PromptPill({ text }: { text: string }) {
  return (
    <div className="rounded-[1.2rem] border border-mission-border/18 bg-bg-secondary/60 px-4 py-3 text-sm text-text-primary">
      {text}
    </div>
  );
}
