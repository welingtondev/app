export interface KnowledgeAsset {
  id?: string;
  user_id?: string;
  title: string;
  subject: string;
  file_name: string;
  mime_type: string;
  summary: string;
  extracted_text: string;
  detected_topics: string[];
  generated_questions: string[];
  created_at?: string;
  updated_at?: string;
}

interface LocalKnowledgeAnalysisParams {
  title: string;
  subject: string;
  fileName: string;
  mimeType: string;
  extractedText: string;
}

const STOP_WORDS = new Set([
  "about",
  "ainda",
  "algo",
  "algum",
  "alguma",
  "aluno",
  "antes",
  "apenas",
  "aqui",
  "assim",
  "aula",
  "cada",
  "como",
  "com",
  "conteudo",
  "conteúdo",
  "contra",
  "cujo",
  "da",
  "das",
  "de",
  "dele",
  "dela",
  "depois",
  "desse",
  "dessa",
  "deste",
  "desta",
  "do",
  "dos",
  "e",
  "ela",
  "ele",
  "em",
  "entre",
  "era",
  "esse",
  "essa",
  "esta",
  "este",
  "estudo",
  "eu",
  "foi",
  "for",
  "foram",
  "ha",
  "isso",
  "isto",
  "mais",
  "mas",
  "materia",
  "matéria",
  "me",
  "mesmo",
  "muito",
  "na",
  "nas",
  "nao",
  "não",
  "no",
  "nos",
  "o",
  "os",
  "ou",
  "para",
  "parte",
  "pelas",
  "pelos",
  "por",
  "porque",
  "pra",
  "qual",
  "quando",
  "que",
  "sem",
  "ser",
  "seu",
  "sua",
  "sobre",
  "tema",
  "tem",
  "texto",
  "the",
  "this",
  "uma",
  "um",
  "você",
  "voce",
]);

export function buildLocalKnowledgeAnalysis(params: LocalKnowledgeAnalysisParams) {
  const normalizedText = collapseWhitespace(params.extractedText);
  const topics = extractRelevantTopics(
    [params.title, params.subject, params.fileName, normalizedText].filter(Boolean).join(" "),
  );
  const summary = buildKnowledgeSummary({
    title: params.title,
    subject: params.subject,
    fileName: params.fileName,
    mimeType: params.mimeType,
    extractedText: normalizedText,
  });
  const questions = buildFeynmanQuestions({
    subject: params.subject,
    topics,
    summary,
  });

  return {
    summary,
    detectedTopics: topics,
    generatedQuestions: questions,
    snippet: normalizedText.slice(0, 3000),
  };
}

export function buildKnowledgeSummary(params: LocalKnowledgeAnalysisParams) {
  const sentences = params.extractedText
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => collapseWhitespace(sentence))
    .filter(Boolean);

  if (sentences.length > 0) {
    return [sentences[0], sentences[1]].filter(Boolean).join(" ");
  }

  return `Material ${params.fileName} anexado em ${params.subject}. Use este arquivo como base para a próxima revisão guiada.`;
}

export function extractRelevantTopics(source: string, limit = 5) {
  const scores = new Map<string, number>();
  const normalizedSource = normalizeForAnalysis(source);

  normalizedSource.split(/\s+/).forEach((word) => {
    if (word.length < 4 || STOP_WORDS.has(word)) {
      return;
    }

    scores.set(word, (scores.get(word) ?? 0) + 1);
  });

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([topic]) => denormalizeTopic(topic));
}

export function buildFeynmanQuestions(params: {
  subject: string;
  topics: string[];
  summary: string;
}) {
  const [mainTopic, secondaryTopic] = params.topics;
  const summaryHook = params.summary.split(/[.!?]/)[0]?.trim();

  return [
    mainTopic
      ? `Explique ${mainTopic} com suas palavras, como se eu tivesse 10 anos.`
      : `Explique a ideia central deste material de ${params.subject} com suas palavras.`,
    secondaryTopic
      ? `Como ${secondaryTopic} se conecta com ${mainTopic || "o tema principal"}?`
      : `Qual parte desse conteúdo ainda parece abstrata ou confusa para você?`,
    summaryHook
      ? `Resuma este ponto em 3 frases: ${summaryHook}.`
      : `Qual é a utilidade prática desse conteúdo em ${params.subject}?`,
  ];
}

export function collapseWhitespace(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function normalizeForAnalysis(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ");
}

function denormalizeTopic(value: string) {
  return value
    .split("-")
    .join(" ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
