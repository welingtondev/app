"use client";

import { startTransition, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Sparkles, WandSparkles } from "lucide-react";
import { generateMissionBlueprint } from "@/actions";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function MissionStudio() {
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [deadline, setDeadline] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [missionType, setMissionType] = useState("study");
  const [xpReward, setXpReward] = useState(20);
  const [priority, setPriority] = useState(3);
  const [microSteps, setMicroSteps] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();
  const supabase = createClient();

  const handleGenerate = () => {
    if (!subject.trim() || !topic.trim()) {
      setError("Preencha materia e tema para eu quebrar a missao.");
      return;
    }

    setError("");
    setGenerating(true);

    startTransition(async () => {
      const result = await generateMissionBlueprint({
        subject,
        topic,
        deadline: deadline || undefined,
      });

      if ("error" in result) {
        setError(result.error || "Nao consegui gerar a missao agora.");
      } else {
        setTitle(result.title);
        setDescription(result.description);
        setPriority(result.priority);
        setXpReward(result.xpReward);
        setMicroSteps(result.microSteps || []);
      }

      setGenerating(false);
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Voce precisa estar logado.");
      setLoading(false);
      return;
    }

    const payloadDescription = [description.trim(), ...microSteps.map((step, index) => `${index + 1}. ${step}`)]
      .filter(Boolean)
      .join("\n");

    const { error: insertError } = await supabase.from("missions").insert({
      user_id: user.id,
      title,
      description: payloadDescription || null,
      mission_type: missionType,
      xp_reward: xpReward,
      subject: subject || null,
      due_date: deadline || null,
      priority,
      status: "pending",
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    router.push("/missions");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="flex flex-col gap-4">
        <Link href="/missions" className="inline-flex items-center gap-2 text-sm text-text-auxiliary hover:text-text-primary">
          <ArrowLeft className="h-4 w-4" />
          Voltar para o radar
        </Link>
        <div>
          <p className="eyebrow mb-3">Estúdio de Missão</p>
          <h1 className="text-3xl font-semibold text-text-primary md:text-4xl">
            Transforme uma matéria grande em um próximo passo leve.
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-text-auxiliary">
            Você diz o tema. A plataforma quebra o estudo em uma missão curta, concreta e pronta para virar sprint.
          </p>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        <form onSubmit={handleSubmit} className="mission-card space-y-6">
          {error ? (
            <div className="rounded-[1.2rem] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Materia">
              <input
                type="text"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Ex.: Fisiologia"
                className="w-full rounded-[1rem] border border-mission-border/20 bg-white px-4 py-3 text-text-primary outline-none focus:border-accent"
                required
              />
            </Field>

            <Field label="Tema">
              <input
                type="text"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="Ex.: Sistema nervoso autonomo"
                className="w-full rounded-[1rem] border border-mission-border/20 bg-white px-4 py-3 text-text-primary outline-none focus:border-accent"
                required
              />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-[0.7fr_0.3fr]">
            <Field label="Prazo">
              <input
                type="date"
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
                className="w-full rounded-[1rem] border border-mission-border/20 bg-white px-4 py-3 text-text-primary outline-none focus:border-accent"
              />
            </Field>

            <Field label="Tipo">
              <select
                value={missionType}
                onChange={(event) => setMissionType(event.target.value)}
                className="w-full rounded-[1rem] border border-mission-border/20 bg-white px-4 py-3 text-text-primary outline-none focus:border-accent"
              >
                <option value="study">Estudo</option>
                <option value="daily">Diaria</option>
                <option value="challenge">Desafio</option>
                <option value="weekly">Semanal</option>
              </select>
            </Field>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="btn-secondary"
          >
            {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <WandSparkles className="mr-2 h-4 w-4" />}
            Quebrar em micro-missao
          </button>

          <Field label="Titulo da missao">
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex.: Fisiologia: sistema nervoso em 20 minutos"
              className="w-full rounded-[1rem] border border-mission-border/20 bg-white px-4 py-3 text-text-primary outline-none focus:border-accent"
              required
            />
          </Field>

          <Field label="Descricao">
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              placeholder="Explique em uma frase o alvo desse sprint."
              className="w-full rounded-[1rem] border border-mission-border/20 bg-white px-4 py-3 text-text-primary outline-none focus:border-accent"
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="XP">
              <input
                type="number"
                min={5}
                max={100}
                value={xpReward}
                onChange={(event) => setXpReward(Number(event.target.value) || 20)}
                className="w-full rounded-[1rem] border border-mission-border/20 bg-white px-4 py-3 text-text-primary outline-none focus:border-accent"
              />
            </Field>

            <Field label="Prioridade">
              <select
                value={priority}
                onChange={(event) => setPriority(Number(event.target.value))}
                className="w-full rounded-[1rem] border border-mission-border/20 bg-white px-4 py-3 text-text-primary outline-none focus:border-accent"
              >
                <option value={1}>Baixa</option>
                <option value={2}>Media</option>
                <option value={3}>Alta</option>
                <option value={4}>Urgente</option>
                <option value={5}>Critica</option>
              </select>
            </Field>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Salvar missao pronta para sprint
          </button>
        </form>

        <aside className="space-y-6">
          <div className="mission-card">
            <p className="eyebrow mb-3">Preview guiado</p>
            <h2 className="text-2xl font-semibold text-text-primary">
              {title || "Sua micro-missao vai aparecer aqui"}
            </h2>
            <p className="mt-3 text-sm leading-7 text-text-auxiliary">
              {description || "Primeiro gere uma quebra automatica para remover a carga de planejar."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip chip-accent">+{xpReward} XP</span>
              <span className="chip">Prioridade {priority}/5</span>
              <span className="chip">{missionType}</span>
            </div>
          </div>

          <div className="mission-card">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-accent" />
              <h2 className="text-xl text-text-primary">Chunking automático</h2>
            </div>
            <div className="mt-4 space-y-3">
              {microSteps.length > 0 ? (
                microSteps.map((step, index) => (
                  <div
                    key={`${index}-${step}`}
                    className="rounded-[1.2rem] border border-mission-border/18 bg-white/80 px-4 py-3 text-sm leading-6 text-text-primary"
                  >
                    {index + 1}. {step}
                  </div>
                ))
              ) : (
                <p className="text-sm text-text-auxiliary">
                  Quando voce gerar a missao, eu transformo o tema em tres passos pequenos para facilitar o comeco.
                </p>
              )}
            </div>
          </div>

          <div className="mission-card">
            <h2 className="text-xl text-text-primary">Regra de ouro</h2>
            <p className="mt-3 text-sm leading-6 text-text-auxiliary">
              Uma boa missao nao promete vencer a materia toda. Ela promete vencer o proximo bloco.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-text-primary">{label}</span>
      {children}
    </label>
  );
}
