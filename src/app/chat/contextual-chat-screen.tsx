"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BrainCircuit,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { chatWithAI, saveFeynmanMemory } from "@/actions";
import { buildFallbackMemoriesFromLogs, buildLearningCoachSnapshot, type LearningMemory } from "@/lib/learning";
import { createClient } from "@/utils/supabase/client";

interface Message {
  role: "user" | "model";
  content: string;
  timestamp: Date;
}

interface StudyLogView {
  created_at: string;
  duration_minutes: number;
  subject: string;
  topic?: string | null;
  notes?: string | null;
}

interface MissionView {
  title: string;
  subject?: string | null;
  priority: number;
}

const DEFAULT_WELCOME: Message[] = [
  {
    role: "model",
    content:
      "Me diga como está sua bateria ou o que você está estudando agora. Eu vou responder usando seu histórico e te devolver um passo simples.",
    timestamp: new Date(),
  },
];

export default function ContextualChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [userInterests, setUserInterests] = useState<string[]>([]);
  const [fullName, setFullName] = useState("");
  const [studyContext, setStudyContext] = useState("");
  const [quickPrompts, setQuickPrompts] = useState<string[]>([]);
  const [snapshot, setSnapshot] = useState<ReturnType<typeof buildLearningCoachSnapshot> | null>(null);
  const [activeFocus, setActiveFocus] = useState<{ subject: string; topic: string } | null>(null);
  const [memoryFeedback, setMemoryFeedback] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const autoSentSeedRef = useRef(false);
  const supabase = createClient();
  const searchParams = useSearchParams();
  const seedPrompt = searchParams.get("prompt") || "";

  useEffect(() => {
    const loadContext = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [
        { data: conversation },
        { data: profile },
        { data: missionsData },
        { data: logsData },
        { data: memoriesData, error: memoriesError },
      ] = await Promise.all([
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
        supabase
          .from("missions")
          .select("title, subject, priority")
          .eq("user_id", user.id)
          .in("status", ["pending", "in_progress"])
          .order("priority", { ascending: false })
          .limit(3),
        supabase
          .from("study_logs")
          .select("created_at, duration_minutes, subject, topic, notes")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("learning_memories")
          .select(
            "subject, topic, mission_title, simplified_summary, raw_explanation, knowledge_gaps, related_topics, practice_prompts, mastery_score, review_count, last_studied_at, next_review_at",
          )
          .eq("user_id", user.id)
          .order("next_review_at", { ascending: true })
          .limit(6),
      ]);

      if (conversation?.messages?.length) {
        setMessages(
          conversation.messages.map((message: { role: string; content: string }) => ({
            role: message.role as "user" | "model",
            content: message.content,
            timestamp: new Date(),
          })),
        );
      } else {
        setMessages(DEFAULT_WELCOME);
      }

      if (profile?.interests) setUserInterests(profile.interests);
      if (profile?.full_name) setFullName(profile.full_name.split(" ")[0]);

      const logs = (logsData || []) as StudyLogView[];
      const missions = (missionsData || []) as MissionView[];
      const memories = memoriesError
        ? buildFallbackMemoriesFromLogs(logs)
        : ((memoriesData || []) as LearningMemory[]);
      const coachSnapshot = buildLearningCoachSnapshot({
        memories,
        logs,
        nextMission: missions[0]
          ? {
              id: missions[0].title,
              title: missions[0].title,
              description: null,
              xp_reward: 0,
              status: "pending",
              mission_type: "study",
              due_date: null,
              priority: missions[0].priority,
              subject: missions[0].subject,
            }
          : null,
      });

      setSnapshot(coachSnapshot);
      setActiveFocus({
        subject: missions[0]?.subject || logs[0]?.subject || "Estudo guiado",
        topic: missions[0]?.title || logs[0]?.topic || logs[0]?.subject || "Último tema estudado",
      });

      const context = [
        missions.length
          ? `Missões atuais: ${missions.map((mission) => mission.title).join("; ")}`
          : "Missões atuais: nenhuma ativa.",
        logs.length
          ? `Estudos recentes: ${logs
              .slice(0, 3)
              .map((log) => `${log.subject}${log.topic ? ` - ${log.topic}` : ""}`)
              .join("; ")}`
          : "Estudos recentes: sem registros.",
        coachSnapshot.dueReviews.length
          ? `Revisões Feynman: ${coachSnapshot.dueReviews.map((item) => item.topic).join("; ")}`
          : "Revisões Feynman: nada urgente.",
        coachSnapshot.relatedTopics.length
          ? `Conteúdos relacionados: ${coachSnapshot.relatedTopics.join(", ")}`
          : "Conteúdos relacionados: ainda em formação.",
      ].join("\n");

      setStudyContext(context);

      const prompts = [
        seedPrompt || "Minha bateria hoje está 4/10. Me devolva um bloco pequeno.",
        missions[0]
          ? `Me explica ${missions[0].title} de um jeito muito simples.`
          : "Me dá uma missão de 15 minutos para começar agora.",
        coachSnapshot.dueReviews[0]?.prompt || "Me faça uma pergunta Feynman sobre o que estudei.",
        coachSnapshot.relatedTopics[0]
          ? `Me conecta ${coachSnapshot.relatedTopics[0]} com o que estou estudando agora.`
          : "Me sugira um conteúdo relacionado que facilite o entendimento.",
      ];

      setQuickPrompts(prompts);
    };

    loadContext();
  }, [seedPrompt, supabase]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!seedPrompt || autoSentSeedRef.current || !studyContext || messages.length === 0) return;

    autoSentSeedRef.current = true;
    autoSendSeed(seedPrompt);
  }, [messages.length, seedPrompt, studyContext]);

  const summaryText = useMemo(() => {
    if (!snapshot) return "Tutor pronto para usar seu histórico assim que você começar a salvar memórias Feynman.";
    if (snapshot.dueReviews.length > 0) {
      return `Tenho ${snapshot.dueReviews.length} revisão(ões) pronta(s) e contexto do seu estudo atual.`;
    }
    return "Estou acompanhando sua missão atual e pronto para consolidar o que você aprender.";
  }, [snapshot]);

  const latestUserExplanation = useMemo(
    () => [...messages].reverse().find((message) => message.role === "user")?.content || "",
    [messages],
  );

  const autoSendSeed = useEffectEvent((prompt: string) => {
    void handleSend(prompt);
  });

  const saveConversation = async (newMessages: Message[]) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("tutor_conversations").upsert(
      {
        user_id: user.id,
        messages: newMessages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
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

      const response = await chatWithAI(content, userInterests, history, studyContext);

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
          content: "Tive um problema agora. Tente mais uma vez em alguns segundos.",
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

  const handleSaveMemory = async () => {
    if (!latestUserExplanation || !activeFocus) return;

    const result = await saveFeynmanMemory({
      subject: activeFocus.subject,
      topic: activeFocus.topic,
      explanation: latestUserExplanation,
      missionTitle: activeFocus.topic,
    });

    if ("success" in result && result.success) {
      setMemoryFeedback("Última explicação salva para revisão futura.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <section className="mission-card">
        <p className="eyebrow mb-2">Tutor Contextualizado</p>
        <h1 className="text-3xl font-semibold text-text-primary">
          {fullName ? `${fullName}, eu já sei o que você está estudando.` : "Eu já sei o que você está estudando."}
        </h1>
        <p className="mt-3 text-sm leading-7 text-text-auxiliary">{summaryText}</p>

        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto] md:items-start">
          <div className="rounded-2xl border border-mission-border/14 bg-white px-4 py-4">
            <div className="flex items-center gap-2 text-text-primary">
              <BrainCircuit className="h-4 w-4 text-accent" />
              <p className="text-sm font-medium">Contexto usado pelo tutor</p>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-text-auxiliary">{studyContext}</p>
          </div>

          <div className="flex flex-wrap gap-2 md:max-w-[220px]">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="rounded-full border border-mission-border/18 bg-white px-3 py-2 text-left text-sm text-text-primary hover:border-accent/40"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mission-card flex min-h-[70vh] flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-mission-border/12 pb-4">
          <div>
            <h2 className="text-xl font-semibold text-text-primary">Chat persistente</h2>
            <p className="mt-1 text-sm text-text-auxiliary">
              Conversa guiada pelo seu estudo atual, pelas revisões e pelos conteúdos relacionados.
            </p>
          </div>
          {messages.length > DEFAULT_WELCOME.length ? (
            <button type="button" onClick={handleClear} className="btn-secondary text-sm">
              <Trash2 className="mr-2 h-4 w-4" />
              Limpar
            </button>
          ) : null}
        </header>

        <div className="mt-4 flex-1 space-y-4 overflow-auto rounded-[1.5rem] bg-bg-secondary/45 p-4">
          {messages.map((message, index) => (
            <div
              key={`${message.timestamp.toISOString()}-${index}`}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex max-w-[92%] gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}>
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

          {loading ? (
            <div className="flex justify-start">
              <div className="chat-bubble-ai flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Pensando com base no seu histórico...</span>
              </div>
            </div>
          ) : null}

          <div ref={messagesEndRef} />
        </div>

        <div className="mt-4 rounded-[1.5rem] border border-mission-border/18 bg-white p-4">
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
            placeholder="Ex.: me testa sobre o que acabei de estudar"
            className="w-full resize-none rounded-2xl border border-mission-border/18 bg-bg-primary/70 px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
            disabled={loading}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/dashboard" className="text-sm font-medium text-accent hover:underline">
                Voltar para o controle de missão
              </Link>
              {latestUserExplanation ? (
                <button type="button" onClick={handleSaveMemory} className="btn-secondary text-sm">
                  Salvar explicação
                </button>
              ) : null}
            </div>
            <div className="flex items-center gap-3">
              {memoryFeedback ? <span className="text-sm text-xp-bar">{memoryFeedback}</span> : null}
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={loading || !input.trim()}
                className="btn-primary"
              >
                <Send className="mr-2 h-4 w-4" />
                Enviar
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
