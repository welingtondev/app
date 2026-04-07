"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { parseInviteLabels } from "@/lib/groups";
import {
  buildFeynmanQuestions,
  buildKnowledgeSummary,
  buildLocalKnowledgeAnalysis,
  extractRelevantTopics,
  type KnowledgeAsset,
} from "@/lib/knowledge";
import {
  buildFallbackMemoriesFromLogs,
  buildLearningCoachSnapshot,
  getNextReviewAt,
  mergeUniqueStrings,
  type LearningMemory,
} from "@/lib/learning";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

interface MissionBlueprintResult {
  title?: string;
  description?: string;
  xpReward?: number;
  priority?: number;
  microSteps?: string[];
}

interface ProfileProgress {
  xp: number | null;
  level: number | null;
  interests?: string[] | null;
}

interface StudyLogSummary {
  duration_minutes: number;
}

interface MissionSummary {
  id: string;
  title: string;
  priority: number;
  due_date: string | null;
  status: string;
}

interface FeynmanAnalysisResult {
  simplifiedSummary: string;
  knowledgeGaps: string[];
  relatedTopics: string[];
  practicePrompts: string[];
  masteryScore: number;
}

interface LearningMemoryRecord {
  subject: string;
  topic: string;
  mission_title: string | null;
  raw_explanation: string;
  simplified_summary: string;
  knowledge_gaps: string[];
  related_topics: string[];
  practice_prompts: string[];
  mastery_score: number;
  review_count: number;
  last_studied_at: string;
  next_review_at: string;
}

interface KnowledgeAssetRecord {
  title: string;
  subject: string;
  file_name: string;
  mime_type: string;
  summary: string;
  extracted_text: string;
  detected_topics: string[];
  generated_questions: string[];
}

interface TutorRuntimeContext {
  profile: {
    interests: string[];
    fullName: string;
  };
  missions: Array<
    MissionSummary & {
      description?: string | null;
      xp_reward?: number | null;
      mission_type?: string | null;
      subject?: string | null;
    }
  >;
  logs: Array<{
    created_at: string;
    duration_minutes: number;
    subject: string;
    topic?: string | null;
    notes?: string | null;
  }>;
  memories: LearningMemory[];
  assets: KnowledgeAsset[];
  coach: ReturnType<typeof buildLearningCoachSnapshot>;
  studyContext: string;
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}

export async function generateMissionBlueprint(params: {
  subject: string;
  topic: string;
  deadline?: string;
}) {
  const subject = params.subject.trim();
  const topic = params.topic.trim();

  if (!subject || !topic) {
    return { error: "Informe a materia e o tema para gerar a missao." };
  }

  const apiKey = process.env.GEMINI_API_KEY || "";

  if (!apiKey) {
    return buildFallbackMissionBlueprint(subject, topic, params.deadline);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Crie uma micro-missao de estudos para um aluno com TDAH e paralisia da decisao.

Materia: ${subject}
Tema: ${topic}
Prazo: ${params.deadline || "sem prazo definido"}

Responda em JSON com este formato:
{
  "title": "string",
  "description": "string",
  "xpReward": number,
  "priority": number,
  "microSteps": ["string", "string", "string"]
}

Regras:
- foco em uma unica sessao de 10 a 25 minutos
- linguagem direta
- sem texto extra fora do JSON`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim();
    const normalized = rawText.replace(/^```json\\s*|```$/g, "").trim();
    const parsed = JSON.parse(normalized) as MissionBlueprintResult;

    return {
      title: parsed.title || `Sprint de ${subject}`,
      description: parsed.description || `Estude ${topic} em um bloco curto.`,
      xpReward: Number(parsed.xpReward) || 20,
      priority: Math.min(Math.max(Number(parsed.priority) || 3, 1), 5),
      microSteps: Array.isArray(parsed.microSteps)
        ? parsed.microSteps.slice(0, 3)
        : buildFallbackMissionBlueprint(subject, topic, params.deadline).microSteps,
    };
  } catch (error) {
    console.error("Erro ao gerar blueprint da missao:", error);
    return buildFallbackMissionBlueprint(subject, topic, params.deadline);
  }
}

function buildFallbackMissionBlueprint(subject: string, topic: string, deadline?: string) {
  const urgency = deadline
    ? Math.max(Math.ceil((new Date(deadline).getTime() - Date.now()) / (24 * 60 * 60 * 1000)), 0)
    : null;
  const priority = urgency !== null && urgency <= 3 ? 4 : urgency !== null && urgency <= 7 ? 3 : 2;
  const xpReward = priority >= 4 ? 30 : 20;

  return {
    title: `${subject}: ${topic} em 20 minutos`,
    description:
      urgency !== null && urgency <= 3
        ? `Missao curta e urgente para ganhar tracao rapida antes do prazo.`
        : `Missao curta para remover a carga de planejar e facilitar o comeco.`,
    xpReward,
    priority,
    microSteps: [
      `Abra ${subject} e localize somente o trecho ligado a ${topic}.`,
      `Passe 15 minutos lendo ou resolvendo o menor bloco que gera progresso real.`,
      "Feche resumindo em voz alta o que ficou claro e o que ainda precisa revisar.",
    ],
  };
}

export async function saveFeynmanMemory(params: {
  subject: string;
  topic: string;
  explanation: string;
  missionTitle?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Nao autenticado." };
  }

  const subject = params.subject.trim();
  const topic = params.topic.trim() || params.subject.trim();
  const explanation = params.explanation.trim();

  if (!subject || !explanation) {
    return { error: "Informe materia e explicacao para salvar a memoria Feynman." };
  }

  const analysis = await analyzeFeynmanExplanation({
    subject,
    topic,
    explanation,
  });

  const { data: existingMemory } = await supabase
    .from("learning_memories")
    .select("review_count, knowledge_gaps, related_topics, practice_prompts")
    .eq("user_id", user.id)
    .eq("subject", subject)
    .eq("topic", topic)
    .maybeSingle<{
      review_count: number | null;
      knowledge_gaps: string[] | null;
      related_topics: string[] | null;
      practice_prompts: string[] | null;
    }>();

  const reviewCount = (existingMemory?.review_count ?? 0) + 1;
  const nextReviewAt = getNextReviewAt(analysis.masteryScore, reviewCount);
  const payload: LearningMemoryRecord & { user_id: string; updated_at: string } = {
    user_id: user.id,
    subject,
    topic,
    mission_title: params.missionTitle || null,
    raw_explanation: explanation,
    simplified_summary: analysis.simplifiedSummary,
    knowledge_gaps: mergeUniqueStrings(existingMemory?.knowledge_gaps, analysis.knowledgeGaps),
    related_topics: mergeUniqueStrings(existingMemory?.related_topics, analysis.relatedTopics),
    practice_prompts: mergeUniqueStrings(existingMemory?.practice_prompts, analysis.practicePrompts),
    mastery_score: analysis.masteryScore,
    review_count: reviewCount,
    last_studied_at: new Date().toISOString(),
    next_review_at: nextReviewAt,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("learning_memories").upsert(payload, {
    onConflict: "user_id,subject,topic",
  });

  revalidatePath("/dashboard");
  revalidatePath("/chat");

  return {
    success: true,
    persisted: !error,
    summary: analysis.simplifiedSummary,
    relatedTopics: analysis.relatedTopics,
    practicePrompts: analysis.practicePrompts,
    nextReviewAt,
    masteryScore: analysis.masteryScore,
  };
}

// 1. A Função de "Cérebro Local" (Fallback)
function buildLocalFallbackResponse(context: any) {
  const lastTopic = context.memories?.[0]?.topic || "seu último assunto";
  const mission = context.missions?.[0]?.title || "sua missão atual";
  
  return `
⚠️ **[Modo Offline Ativado]** Estou com instabilidade na conexão, mas conheço seu progresso. 

Não pare agora! Baseado no seu histórico:
- **Onde paramos:** ${mission}
- **Ponto de atenção:** Lembre-se de focar em ${lastTopic}.

**Desafio Rápido:**
Tente me explicar em uma frase: *O que é o conceito principal de ${lastTopic}?* Vou registrar sua resposta e analisar assim que a conexão voltar.
  `;
}

export async function chatWithAI(
  message: string,
  interests: string[] = [],
  history: { role: string; content: string }[] = [],
  studyContext?: string,
) {
  const runtimeContext = await loadTutorRuntimeContext(studyContext, interests);
  
  try {
    const apiKey = process.env.GEMINI_API_KEY || "";
    if (!apiKey) throw new Error("API key not configured");

    const response = await requestGeminiTutorResponse({
      apiKey,
      message,
      interests,
      history,
      studyContext: runtimeContext.studyContext
    });

    if (!response) throw new Error("Empty AI response");
    return response;

  } catch (error) {
    console.error("Falha na IA Externa:", error);
    
    // O SEGREDO: Em vez de erro, retorna o guia local
    return buildLocalFallbackResponse(runtimeContext);
  }
}

async function requestGeminiTutorResponse(params: {
  apiKey: string;
  message: string;
  interests: string[];
  history: { role: string; content: string }[];
  studyContext?: string;
}) {
  const genAI = new GoogleGenerativeAI(params.apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    systemInstruction: getTutorSystemInstruction(),
  });

  const formattedHistory = params.history.map((entry) => ({
    role: entry.role === "model" ? "model" : "user",
    parts: [{ text: entry.content }],
  }));

  const chat = model.startChat({
    history: formattedHistory,
  });

  const result = await chat.sendMessage(buildTutorPrompt(params.message, params.interests, params.studyContext));
  return result.response.text().trim();
}

async function requestGroqTutorResponse(params: {
  message: string;
  interests: string[];
  history: { role: string; content: string }[];
  studyContext?: string;
}) {
  const apiKey = process.env.GROQ_API_KEY || "";

  if (!apiKey) {
    return "";
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content: getTutorSystemInstruction(),
        },
        ...params.history.map((entry) => ({
          role: entry.role === "model" ? "assistant" : "user",
          content: entry.content,
        })),
        {
          role: "user",
          content: buildTutorPrompt(params.message, params.interests, params.studyContext),
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq request failed with status ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return data.choices?.[0]?.message?.content?.trim() || "";
}

function getTutorSystemInstruction() {
  return `Voce e um tutor Feynman, proativo e minimalista, especializado em alunos com dificuldade de foco.

Diretrizes:
1. Seja curto, claro e util.
2. Quando houver travamento, devolva um unico proximo passo.
3. Use linguagem simples, exemplos concretos e analogias ligadas aos interesses do usuario.
4. Sempre que possivel, valide entendimento com uma pergunta Feynman.
5. Use o historico do aluno para continuar de onde ele parou.
6. Sugira conteudos relacionados apenas quando ajudarem a entender melhor o tema atual.
7. Evite excesso de opcoes e texto longo.`;
}

function buildTutorPrompt(message: string, interests: string[], studyContext?: string) {
  let prompt = message;

  if (interests.length > 0) {
    prompt += `\n\nIMPORTANTE: O aluno tem os seguintes interesses/hobbies: ${interests.join(", ")}. Use analogias relacionadas a esses interesses para explicar conceitos dificeis.`;
  }

  if (studyContext) {
    prompt += `\n\nCONTEXTO ATUAL DO ALUNO:\n${studyContext}`;
  }

  return prompt;
}

async function loadTutorRuntimeContext(studyContext?: string, interests: string[] = []) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let missions: TutorRuntimeContext["missions"] = [];
  let logs: TutorRuntimeContext["logs"] = [];
  let memories: LearningMemory[] = [];
  let assets: KnowledgeAsset[] = [];
  let profileInterests: string[] = [];
  let fullName = "";

  if (user) {
    const [
      { data: profileData },
      { data: missionsData },
      { data: logsData },
      { data: memoriesData, error: memoriesError },
      { data: assetsData },
    ] = await Promise.all([
      supabase.from("profiles").select("full_name, interests").eq("id", user.id).maybeSingle(),
      supabase
        .from("missions")
        .select("id, title, description, xp_reward, status, mission_type, due_date, priority, subject")
        .eq("user_id", user.id)
        .in("status", ["pending", "in_progress"])
        .order("priority", { ascending: false })
        .order("due_date", { ascending: true, nullsFirst: false })
        .limit(5),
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
        .limit(8),
      supabase
        .from("knowledge_assets")
        .select("id, title, subject, file_name, mime_type, summary, extracted_text, detected_topics, generated_questions, created_at, updated_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(4),
    ]);

    profileInterests = (profileData?.interests as string[] | null) || [];
    fullName = (profileData?.full_name as string | null) || "";
    missions = (missionsData || []) as TutorRuntimeContext["missions"];
    logs = (logsData || []) as TutorRuntimeContext["logs"];
    memories = memoriesError ? buildFallbackMemoriesFromLogs(logs) : ((memoriesData || []) as LearningMemory[]);
    assets = (assetsData || []) as KnowledgeAsset[];
  }

  const nextMission = missions[0]
    ? {
        id: missions[0].id,
        title: missions[0].title,
        description: missions[0].description || null,
        xp_reward: Number(missions[0].xp_reward) || 0,
        status: missions[0].status,
        mission_type: missions[0].mission_type || "study",
        due_date: missions[0].due_date,
        priority: missions[0].priority,
        subject: missions[0].subject || null,
      }
    : null;

  const coach = buildLearningCoachSnapshot({
    memories,
    logs,
    nextMission,
  });

  const recentAssetTopics = mergeUniqueStrings(assets.flatMap((asset) => asset.detected_topics)).slice(0, 4);
  const assetSummary = assets[0]
    ? `Materiais enviados: ${assets
        .slice(0, 2)
        .map((asset) => `${asset.title} (${asset.detected_topics.slice(0, 2).join(", ") || "sem tópicos"})`)
        .join("; ")}`
    : "Materiais enviados: nenhum recente.";
  const generatedContext = [
    missions.length
      ? `Missões atuais: ${missions.map((mission) => mission.title).join("; ")}`
      : "Missões atuais: nenhuma ativa.",
    logs.length
      ? `Estudos recentes: ${logs
          .slice(0, 3)
          .map((log) => `${log.subject}${log.topic ? ` - ${log.topic}` : ""}`)
          .join("; ")}`
      : "Estudos recentes: sem registros.",
    coach.dueReviews.length
      ? `Revisões Feynman: ${coach.dueReviews.map((item) => item.topic).join("; ")}`
      : "Revisões Feynman: nada urgente.",
    coach.relatedTopics.length || recentAssetTopics.length
      ? `Conteúdos relacionados: ${mergeUniqueStrings(coach.relatedTopics, recentAssetTopics).join(", ")}`
      : "Conteúdos relacionados: ainda em formação.",
    assetSummary,
  ].join("\n");

  return {
    profile: {
      interests: mergeUniqueStrings(profileInterests, interests),
      fullName,
    },
    missions,
    logs,
    memories,
    assets,
    coach,
    studyContext: [generatedContext, studyContext].filter(Boolean).join("\n\n"),
  } satisfies TutorRuntimeContext;
}

function shouldPreferLocalTutorResponse(message: string, runtimeContext: TutorRuntimeContext) {
  const lowerMessage = message.toLowerCase();

  if (runtimeContext.missions.length === 0 && runtimeContext.memories.length === 0 && runtimeContext.logs.length === 0) {
    return false;
  }

  return /bateria|trav|paralis|comec|comec|procrast|desanim|pr[oó]ximo|agora|revis[aã]o|quiz|pergunta|miss[aã]o|feynman|check-?in/.test(
    lowerMessage,
  );
}

function buildLocalTutorResponse(params: {
  message: string;
  interests: string[];
  runtimeContext: TutorRuntimeContext;
  reason: "deterministic" | "missing_api_key" | "provider_error";
}) {
  const coach = params.runtimeContext.coach;
  const nextMission = params.runtimeContext.missions[0]
    ? {
        id: params.runtimeContext.missions[0].id,
        title: params.runtimeContext.missions[0].title,
        description: params.runtimeContext.missions[0].description || null,
        xp_reward: Number(params.runtimeContext.missions[0].xp_reward) || 0,
        status: params.runtimeContext.missions[0].status,
        mission_type: "study",
        due_date: params.runtimeContext.missions[0].due_date,
        priority: params.runtimeContext.missions[0].priority,
        subject: params.runtimeContext.missions[0].subject,
      }
    : null;
  const currentFocus = nextMission?.title || coach.currentFocusLabel;
  const latestMemory = params.runtimeContext.memories[0];
  const latestLog = params.runtimeContext.logs[0];
  const relatedTopic = params.runtimeContext.coach.relatedTopics[0];
  const dueReview = params.runtimeContext.coach.dueReviews[0];
  const latestAsset = params.runtimeContext.assets[0];
  const lowerMessage = params.message.toLowerCase();
  const analogy = params.interests[0] ? ` Se ajudar, pense nisso pela lente de ${params.interests[0]}.` : "";
  const fallbackIntro =
    params.reason === "deterministic"
      ? "Resposta local imediata: consigo te orientar agora sem depender da IA externa."
      : params.reason === "provider_error"
        ? "IA externa offline, mas eu lembro de você e continuo com o seu contexto salvo."
        : "Estou usando meu modo local agora, baseado no que você já estudou."
  ;

  const assetLine = latestAsset
    ? `Último material enviado: ${latestAsset.title}${latestAsset.detected_topics[0] ? ` • tópico forte: ${latestAsset.detected_topics[0]}` : ""}.`
    : "";

  if (/bateria|trav|paralis|comec|procrast|desanim|nao consigo/.test(lowerMessage)) {
    return [
      fallbackIntro,
      `Próximo passo: sente aqui e faça ${currentFocus} por 10 a 20 minutos, sem abrir outra frente.`,
      latestLog
        ? `Seu último registro foi ${latestLog.subject}${latestLog.topic ? ` - ${latestLog.topic}` : ""}. Continuar dali custa menos energia do que recomeçar.`
        : "Comece pelo menor bloco que gera progresso real agora.",
      dueReview ? `Feche respondendo: ${dueReview.prompt}` : `Feche explicando ${currentFocus} como se eu tivesse 10 anos.`,
      assetLine,
    ].join("\n\n");
  }

  if (/explica|resum|entendi|como se eu tivesse 10|feynman/.test(lowerMessage)) {
    return [
      fallbackIntro,
      latestMemory?.simplified_summary || latestAsset?.summary || `Resumo curto: ${currentFocus} é o foco mais importante do seu estudo agora.`,
      latestMemory?.knowledge_gaps?.[0]
        ? `Ponto para reforçar: ${latestMemory.knowledge_gaps[0]}.`
        : `Ponto para reforçar: tente explicar a ideia central de ${currentFocus} em três frases.`,
      relatedTopic ? `Conexão útil: ${relatedTopic}.${analogy}` : `Use um exemplo concreto do seu material para validar se entendeu.${analogy}`,
    ].join("\n\n");
  }

  if (/pergunta|teste|revisa|revisao|quiz/.test(lowerMessage)) {
    return [
      fallbackIntro,
      `Pergunta Feynman: ${dueReview?.prompt || latestAsset?.generated_questions?.[0] || `Explique ${currentFocus} com suas palavras, sem olhar o material.`}`,
      relatedTopic ? `Se acertar isso, conecte o tema com ${relatedTopic}.` : "Se responder bem, eu posso transformar isso em memória de revisão depois.",
    ].join("\n\n");
  }

  return [
    fallbackIntro,
    `Sua missão agora é ${currentFocus}.`,
    latestMemory?.knowledge_gaps?.[0]
      ? `Última lacuna registrada: ${latestMemory.knowledge_gaps[0]}.`
      : latestAsset?.detected_topics?.[0]
        ? `Último tópico detectado nos seus materiais: ${latestAsset.detected_topics[0]}.`
        : "Ainda sem lacuna explícita registrada, então vamos pelo foco atual.",
    `Minha recomendação: faça um bloco curto agora e feche com esta pergunta: ${dueReview?.prompt || latestAsset?.generated_questions?.[0] || `O que você entendeu de ${currentFocus}?`}`,
  ].join("\n\n");
}

export async function ingestKnowledgeAsset(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Não autenticado." };
  }

  const fileEntry = formData.get("file");
  const subject = String(formData.get("subject") || "").trim() || "Material enviado";
  const title = String(formData.get("title") || "").trim();

  if (!(fileEntry instanceof File)) {
    return { error: "Envie um arquivo PDF, imagem ou texto." };
  }

  const analysis = await analyzeKnowledgeUpload({
    file: fileEntry,
    subject,
    title: title || fileEntry.name.replace(/\.[^.]+$/, ""),
  });

  const assetPayload: KnowledgeAssetRecord & { user_id: string } = {
    user_id: user.id,
    title: analysis.title,
    subject,
    file_name: fileEntry.name,
    mime_type: fileEntry.type || "application/octet-stream",
    summary: analysis.summary,
    extracted_text: analysis.extractedText,
    detected_topics: analysis.detectedTopics,
    generated_questions: analysis.generatedQuestions,
  };

  const { error: assetError } = await supabase.from("knowledge_assets").insert(assetPayload);

  if (assetError) {
    console.error("Erro ao salvar knowledge asset:", assetError);
    return { error: "Não consegui salvar o material agora." };
  }

  const memoryRows: Array<LearningMemoryRecord & { user_id: string; updated_at: string }> = analysis.detectedTopics
    .slice(0, 3)
    .map((topic, index) => ({
      user_id: user.id,
      subject,
      topic,
      mission_title: analysis.title,
      raw_explanation: analysis.extractedText.slice(0, 2500),
      simplified_summary: analysis.summary,
      knowledge_gaps:
        index === 0
          ? [`Explique ${topic} com um exemplo prático usando o material enviado.`]
          : [],
      related_topics: mergeUniqueStrings(
        analysis.detectedTopics.filter((item) => item !== topic).slice(0, 4),
      ),
      practice_prompts: mergeUniqueStrings(
        analysis.generatedQuestions.filter((question) =>
          question.toLowerCase().includes(topic.toLowerCase()) || index === 0,
        ),
      ).slice(0, 4),
      mastery_score: 4,
      review_count: 1,
      last_studied_at: new Date().toISOString(),
      next_review_at: getNextReviewAt(4, 1),
      updated_at: new Date().toISOString(),
    }));

  if (memoryRows.length > 0) {
    const { error: memoryError } = await supabase.from("learning_memories").upsert(memoryRows, {
      onConflict: "user_id,subject,topic",
    });

    if (memoryError) {
      console.error("Erro ao alimentar memórias com o arquivo:", memoryError);
    }
  }

  revalidatePath("/chat");
  revalidatePath("/dashboard");

  return {
    success: true,
    title: analysis.title,
    summary: analysis.summary,
    detectedTopics: analysis.detectedTopics,
    generatedQuestions: analysis.generatedQuestions,
    mode: analysis.mode,
  };
}

async function analyzeKnowledgeUpload(params: {
  file: File;
  subject: string;
  title: string;
}) {
  const localExtraction = await extractKnowledgePayloadFromFile(params.file);
  let baseAnalysis = buildLocalKnowledgeAnalysis({
    title: params.title,
    subject: params.subject,
    fileName: params.file.name,
    mimeType: params.file.type || "application/octet-stream",
    extractedText: localExtraction.extractedText,
  });

  if (shouldUseGeminiForAssetAnalysis(params.file, localExtraction.extractedText)) {
    try {
      const enriched = await requestGeminiKnowledgeAnalysis({
        file: params.file,
        subject: params.subject,
        title: params.title,
        fallbackSummary: baseAnalysis.summary,
      });

      if (enriched) {
        baseAnalysis = {
          summary: enriched.summary || baseAnalysis.summary,
          detectedTopics: mergeUniqueStrings(enriched.detectedTopics, baseAnalysis.detectedTopics).slice(0, 5),
          generatedQuestions: mergeUniqueStrings(
            enriched.generatedQuestions,
            baseAnalysis.generatedQuestions,
          ).slice(0, 5),
          snippet: localExtraction.extractedText || baseAnalysis.snippet,
        };
      }
    } catch (error) {
      console.error("Erro ao enriquecer knowledge asset com Gemini:", error);
    }
  }

  return {
    title: params.title,
    summary: baseAnalysis.summary,
    detectedTopics: baseAnalysis.detectedTopics.length > 0 ? baseAnalysis.detectedTopics : extractRelevantTopics(params.title),
    generatedQuestions:
      baseAnalysis.generatedQuestions.length > 0
        ? baseAnalysis.generatedQuestions
        : buildFeynmanQuestions({
            subject: params.subject,
            topics: extractRelevantTopics(params.title),
            summary: baseAnalysis.summary,
          }),
    extractedText: localExtraction.extractedText || baseAnalysis.summary,
    mode: localExtraction.mode,
  };
}

async function extractKnowledgePayloadFromFile(file: File) {
  const mimeType = file.type || "application/octet-stream";

  if (
    mimeType.startsWith("text/") ||
    mimeType === "application/json" ||
    mimeType === "text/csv" ||
    mimeType === "application/xml"
  ) {
    const extractedText = (await file.text()).slice(0, 12000);
    return { extractedText, mode: "local-text" as const };
  }

  return {
    extractedText: buildKnowledgeSummary({
      title: file.name.replace(/\.[^.]+$/, ""),
      subject: "Material enviado",
      fileName: file.name,
      mimeType,
      extractedText: "",
    }),
    mode: "metadata-only" as const,
  };
}

function shouldUseGeminiForAssetAnalysis(file: File, extractedText: string) {
  if (!process.env.GEMINI_API_KEY) {
    return false;
  }

  if (file.type.startsWith("image/") || file.type === "application/pdf") {
    return true;
  }

  return extractedText.length < 300;
}

async function requestGeminiKnowledgeAnalysis(params: {
  file: File;
  subject: string;
  title: string;
  fallbackSummary: string;
}) {
  const apiKey = process.env.GEMINI_API_KEY || "";

  if (!apiKey) {
    return null;
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const fileBuffer = Buffer.from(await params.file.arrayBuffer());
  const result = await model.generateContent([
    {
      text: `Analise este material de estudo e responda APENAS em JSON.

Assunto: ${params.subject}
Título: ${params.title}
Resumo local atual: ${params.fallbackSummary}

Formato:
{
  "summary": "string",
  "detectedTopics": ["string"],
  "generatedQuestions": ["string", "string", "string"]
}

Regras:
- detectedTopics com no máximo 5 itens
- generatedQuestions em estilo Feynman, curtas e úteis
- priorize o conteúdo real do material`,
    },
    {
      inlineData: {
        data: fileBuffer.toString("base64"),
        mimeType: params.file.type || "application/octet-stream",
      },
    },
  ]);

  const rawText = result.response.text().trim();
  const normalized = rawText.replace(/^```json\s*|```$/g, "").trim();
  const parsed = JSON.parse(normalized) as {
    summary?: string;
    detectedTopics?: string[];
    generatedQuestions?: string[];
  };

  return {
    summary: parsed.summary || params.fallbackSummary,
    detectedTopics: mergeUniqueStrings(parsed.detectedTopics || []).slice(0, 5),
    generatedQuestions: mergeUniqueStrings(parsed.generatedQuestions || []).slice(0, 5),
  };
}

export async function completeMission(missionId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autenticado" };

  const { data: mission } = await supabase
    .from("missions")
    .select("*")
    .eq("id", missionId)
    .eq("user_id", user.id)
    .single();

  if (!mission) return { error: "Missão não encontrada" };
  if (mission.status === "completed") return { error: "Missão já completada" };

  const xpReward = mission.xp_reward || 10;

  const { data: profile } = await supabase
    .from("profiles")
    .select("xp, level")
    .eq("id", user.id)
    .single();

  const newXP = (profile?.xp ?? 0) + xpReward;
  const newLevel = Math.floor(newXP / 100) + 1;

  await supabase
    .from("missions")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", missionId);

  await supabase
    .from("profiles")
    .update({ xp: newXP, level: newLevel })
    .eq("id", user.id);

  revalidatePath("/dashboard");
  revalidatePath("/missions");
  return { success: true, xp: xpReward, newXP, newLevel };
}

export async function saveInterests(interests: string[]) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autenticado" };

  await supabase
    .from("profiles")
    .update({ interests })
    .eq("id", user.id);

  revalidatePath("/dashboard");
  revalidatePath("/chat");
  return { success: true };
}

export async function createStudyGroup(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const name = String(formData.get("name") || "").trim();
  const focus = String(formData.get("focus") || "").trim();
  const collectiveMission = String(formData.get("collectiveMission") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const mode = String(formData.get("mode") || "study") === "work" ? "work" : "study";
  const inviteLabels = parseInviteLabels(String(formData.get("invites") || ""));

  if (!name) {
    redirect("/groups?error=nome-da-sala");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, username")
    .eq("id", user.id)
    .single<{ full_name: string | null; username: string | null }>();

  const displayName =
    profile?.full_name?.trim() || profile?.username?.trim() || user.email?.split("@")[0] || "Membro";

  try {
    const { data: group, error: groupError } = await supabase
      .from("study_groups")
      .insert({
        owner_id: user.id,
        name,
        focus: focus || null,
        collective_mission: collectiveMission || focus || null,
        description: description || null,
        mode,
        access_code: createGroupAccessCode(),
      })
      .select("id")
      .single<{ id: string }>();

    if (groupError || !group) {
      throw groupError || new Error("Nao foi possivel criar a sala.");
    }

    await supabase.from("study_group_members").upsert(
      {
        group_id: group.id,
        user_id: user.id,
        display_name: displayName,
        role: "owner",
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: "group_id,user_id" },
    );

    if (inviteLabels.length > 0) {
      await supabase.from("study_group_invites").insert(
        inviteLabels.map((label) => ({
          group_id: group.id,
          invited_label: label,
          invited_by: user.id,
          status: "pending",
        })),
      );
    }
  } catch (error) {
    console.error("Erro ao criar sala:", error);
    redirect("/groups?error=criar-sala");
  }

  revalidatePath("/dashboard");
  revalidatePath("/groups");
  redirect("/groups?status=sala-criada");
}

export async function joinStudyGroup(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const accessCode = String(formData.get("accessCode") || "")
    .trim()
    .toUpperCase();

  if (!accessCode) {
    redirect("/groups?error=codigo");
  }

  const [{ data: profile }, { data: group }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, username")
      .eq("id", user.id)
      .single<{ full_name: string | null; username: string | null }>(),
    supabase
      .from("study_groups")
      .select("id")
      .eq("access_code", accessCode)
      .maybeSingle<{ id: string }>(),
  ]);

  if (!group) {
    redirect("/groups?error=sala-nao-encontrada");
  }

  const displayName =
    profile?.full_name?.trim() || profile?.username?.trim() || user.email?.split("@")[0] || "Membro";

  const { error } = await supabase.from("study_group_members").upsert(
    {
      group_id: group.id,
      user_id: user.id,
      display_name: displayName,
      role: "member",
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: "group_id,user_id" },
  );

  if (error) {
    console.error("Erro ao entrar na sala:", error);
    redirect("/groups?error=entrar-na-sala");
  }

  revalidatePath("/dashboard");
  revalidatePath("/groups");
  redirect("/groups?status=entrou-na-sala");
}

export async function markGroupPresence(groupIds: string[]) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || groupIds.length === 0) {
    return { success: false };
  }

  const { error } = await supabase
    .from("study_group_members")
    .update({ last_seen_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .in("group_id", groupIds);

  if (error) {
    console.error("Erro ao atualizar presença do grupo:", error);
    return { success: false };
  }

  return { success: true };
}

export async function logStudy(subject: string, topic: string, durationMinutes: number, moodBefore?: string, moodAfter?: string, notes?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autenticado" };

  await supabase
    .from("study_logs")
    .insert({
      user_id: user.id,
      subject,
      topic: topic || null,
      duration_minutes: durationMinutes,
      mood_before: moodBefore || null,
      mood_after: moodAfter || null,
      notes: notes || null,
    });

  const xpForStudy = Math.floor(durationMinutes / 10) * 5;

  const { data: profile } = await supabase
    .from("profiles")
    .select("xp, level")
    .eq("id", user.id)
    .single();

  if (profile) {
    const newXP = (profile.xp ?? 0) + xpForStudy;
    const newLevel = Math.floor(newXP / 100) + 1;

    await supabase
      .from("profiles")
      .update({ xp: newXP, level: newLevel })
      .eq("id", user.id);
  }

  revalidatePath("/dashboard");
  return { success: true, xp: xpForStudy };
}

async function analyzeFeynmanExplanation(params: {
  subject: string;
  topic: string;
  explanation: string;
}) {
  const apiKey = process.env.GEMINI_API_KEY || "";

  if (!apiKey) {
    return buildFallbackFeynmanAnalysis(params);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Analise a explicação de um aluno usando a técnica de Feynman.

Matéria: ${params.subject}
Tema: ${params.topic}
Explicação do aluno:
${params.explanation}

Responda APENAS em JSON com este formato:
{
  "simplifiedSummary": "string",
  "knowledgeGaps": ["string"],
  "relatedTopics": ["string"],
  "practicePrompts": ["string", "string", "string"],
  "masteryScore": 0
}

Regras:
- masteryScore deve ser um número de 0 a 10
- conhecimento fraco se houver confusão, conhecimento forte se a explicação estiver clara
- practicePrompts devem ser perguntas curtas para revisão futura`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim();
    const normalized = rawText.replace(/^```json\s*|```$/g, "").trim();
    const parsed = JSON.parse(normalized) as FeynmanAnalysisResult;

    return {
      simplifiedSummary:
        parsed.simplifiedSummary ||
        `Resumo simples de ${params.topic}: ${params.explanation.slice(0, 180)}`,
      knowledgeGaps: normalizeStringList(parsed.knowledgeGaps),
      relatedTopics: normalizeStringList(parsed.relatedTopics).slice(0, 5),
      practicePrompts: normalizeStringList(parsed.practicePrompts).slice(0, 4),
      masteryScore: Math.max(0, Math.min(Number(parsed.masteryScore) || 5, 10)),
    } satisfies FeynmanAnalysisResult;
  } catch (error) {
    console.error("Erro ao analisar memória Feynman:", error);
    return buildFallbackFeynmanAnalysis(params);
  }
}

function buildFallbackFeynmanAnalysis(params: {
  subject: string;
  topic: string;
  explanation: string;
}) {
  const compactExplanation = params.explanation.replace(/\s+/g, " ").trim();
  const segments = compactExplanation
    .split(/[.!?]/)
    .map((segment) => segment.trim())
    .filter(Boolean);
  const summary = segments[0]
    ? `${params.topic}: ${segments[0]}.`
    : `Resumo curto de ${params.topic} salvo para revisão futura.`;
  const masteryScore = compactExplanation.length > 280 ? 7 : compactExplanation.length > 140 ? 6 : 4;

  return {
    simplifiedSummary: summary,
    knowledgeGaps:
      masteryScore <= 5
        ? [`Explique ${params.topic} novamente usando um exemplo concreto.`]
        : [],
    relatedTopics: extractRelatedTopics(params.topic, compactExplanation),
    practicePrompts: [
      `Explique ${params.topic} com suas palavras em 3 frases.`,
      `Qual é a ideia central de ${params.topic}?`,
      `Onde ${params.topic} se conecta com ${params.subject}?`,
    ],
    masteryScore,
  } satisfies FeynmanAnalysisResult;
}

function extractRelatedTopics(topic: string, explanation: string) {
  const words = mergeUniqueStrings(
    topic.split(/\s+/),
    explanation
      .split(/\s+/)
      .filter((word) => word.length > 6)
      .slice(0, 6),
  );

  return words.filter((word) => word.toLowerCase() !== topic.toLowerCase()).slice(0, 5);
}

function normalizeStringList(values?: string[]) {
  return mergeUniqueStrings(values || []).slice(0, 5);
}

function createGroupAccessCode() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
}

export async function generateAdaptiveSchedule() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autenticado" };

  const { data: missions } = await supabase
    .from("missions")
    .select("*")
    .eq("user_id", user.id)
    .in("status", ["pending", "in_progress"])
    .order("due_date", { ascending: true });

  const { data: profile } = await supabase
    .from("profiles")
    .select("xp, level, interests")
    .eq("id", user.id)
    .single<ProfileProgress>();

  const { data: studyLogs } = await supabase
    .from("study_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10)
    .returns<StudyLogSummary[]>();

  const typedMissions = (missions || []) as MissionSummary[];
  const totalStudyMinutes = studyLogs?.reduce((sum, log) => sum + log.duration_minutes, 0) || 0;
  const avgSessionMinutes = studyLogs?.length ? totalStudyMinutes / studyLogs.length : 25;

  const pendingMissions = typedMissions.filter((mission) => mission.status === "pending");
  const overdueMissions = pendingMissions.filter(
    (mission) => mission.due_date && new Date(mission.due_date) < new Date(),
  );

  if (overdueMissions.length > 0) {
    for (const mission of overdueMissions) {
      const newDueDate = new Date();
      newDueDate.setDate(newDueDate.getDate() + 3);
      await supabase
        .from("missions")
        .update({ due_date: newDueDate.toISOString(), priority: Math.min(mission.priority + 1, 5) })
        .eq("id", mission.id);
    }
  }

  const apiKey = process.env.GEMINI_API_KEY || "";
  if (!apiKey) return { error: "API key não configurada", schedule: null, avgSessionMinutes: Math.round(avgSessionMinutes), totalStudyMinutes, overdueCount: overdueMissions.length };

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Crie um cronograma de estudos adaptativo para esta semana baseado nos dados do aluno:

- Nível: ${profile?.level ?? 1}
- XP Total: ${profile?.xp ?? 0}
- Sessão média de estudo: ${Math.round(avgSessionMinutes)} minutos
- Missões pendentes: ${pendingMissions.map((mission) => `${mission.title} (prioridade ${mission.priority})`).join(", ") || "Nenhuma"}
- Missões atrasadas: ${overdueMissions.map((mission) => mission.title).join(", ") || "Nenhuma"}
- Interesses: ${profile?.interests?.join(", ") || "Não definidos"}

Sugira:
1. Uma meta diária realista baseada na média de estudo
2. Ordem de prioridade das missões
3. Um incentivo motivacional curto

Responda em formato simples, direto, com bullet points.`;

    const result = await model.generateContent(prompt);
    const schedule = result.response.text();

    return { success: true, schedule, avgSessionMinutes: Math.round(avgSessionMinutes), totalStudyMinutes, overdueCount: overdueMissions.length };
  } catch (error) {
    console.error("Erro ao gerar cronograma:", error);
    return { error: "Serviço de IA temporariamente indisponível. Tente novamente em instantes.", schedule: null, avgSessionMinutes: Math.round(avgSessionMinutes), totalStudyMinutes, overdueCount: overdueMissions.length };
  }
}


