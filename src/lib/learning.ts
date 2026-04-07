import type { AttentionMission, StudyLogEntry } from "@/lib/attention";

export interface LearningMemory {
  id?: string;
  subject: string;
  topic: string;
  mission_title?: string | null;
  simplified_summary: string;
  raw_explanation?: string | null;
  knowledge_gaps: string[];
  related_topics: string[];
  practice_prompts: string[];
  mastery_score: number;
  review_count: number;
  last_studied_at: string;
  next_review_at: string;
}

export interface LearningReviewItem {
  subject: string;
  topic: string;
  prompt: string;
  dueLabel: string;
  masteryLabel: string;
}

export interface LearningCoachSnapshot {
  currentFocusLabel: string;
  dueReviews: LearningReviewItem[];
  relatedTopics: string[];
  reinforcementPrompts: string[];
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function getNextReviewAt(masteryScore: number, reviewCount: number) {
  const normalizedMastery = Math.max(0, Math.min(masteryScore, 10));
  const intervalDays =
    normalizedMastery <= 3
      ? 1
      : normalizedMastery <= 6
        ? Math.max(2, Math.min(4, reviewCount + 2))
        : Math.max(4, Math.min(10, reviewCount + 4));

  return new Date(Date.now() + intervalDays * DAY_IN_MS).toISOString();
}

export function mergeUniqueStrings(...groups: Array<string[] | null | undefined>) {
  return [...new Set(groups.flat().map((item) => item?.trim()).filter(Boolean) as string[])];
}

export function buildFallbackMemoriesFromLogs(logs: StudyLogEntry[]) {
  return logs
    .filter((log) => log.notes?.trim())
    .slice(0, 6)
    .map<LearningMemory>((log, index) => ({
      id: `fallback-${index}`,
      subject: log.subject,
      topic: log.topic || log.subject,
      mission_title: log.topic || log.subject,
      raw_explanation: log.notes || null,
      simplified_summary: log.notes || `${log.subject}: revisão registrada.`,
      knowledge_gaps: [],
      related_topics: [],
      practice_prompts: [
        `Explique ${log.topic || log.subject} em linguagem simples sem olhar o material.`,
      ],
      mastery_score: 5,
      review_count: 1,
      last_studied_at: log.created_at,
      next_review_at: new Date(Date.now() + DAY_IN_MS).toISOString(),
    }));
}

export function buildLearningCoachSnapshot(params: {
  memories: LearningMemory[];
  logs: StudyLogEntry[];
  nextMission: AttentionMission | null;
}) {
  const { memories, logs, nextMission } = params;
  const orderedMemories = [...memories].sort(
    (a, b) => new Date(a.next_review_at).getTime() - new Date(b.next_review_at).getTime(),
  );
  const dueReviews = orderedMemories
    .filter((memory) => new Date(memory.next_review_at).getTime() <= Date.now() + DAY_IN_MS)
    .slice(0, 3)
    .map<LearningReviewItem>((memory) => ({
      subject: memory.subject,
      topic: memory.topic,
      prompt:
        memory.practice_prompts[0] ||
        `Explique ${memory.topic} como se eu tivesse 10 anos.`,
      dueLabel: getDueLabel(memory.next_review_at),
      masteryLabel: getMasteryLabel(memory.mastery_score),
    }));

  const relatedTopics = mergeUniqueStrings(
    nextMission?.subject ? [nextMission.subject] : [],
    orderedMemories.flatMap((memory) => memory.related_topics),
    logs.map((log) => log.topic || log.subject),
  ).slice(0, 5);

  const reinforcementPrompts = mergeUniqueStrings(
    orderedMemories.flatMap((memory) => memory.practice_prompts),
    dueReviews.map((item) => item.prompt),
  ).slice(0, 4);

  return {
    currentFocusLabel: nextMission?.title || orderedMemories[0]?.topic || "Seu próximo bloco de estudo",
    dueReviews,
    relatedTopics,
    reinforcementPrompts,
  } satisfies LearningCoachSnapshot;
}

function getDueLabel(nextReviewAt: string) {
  const diff = Math.ceil((new Date(nextReviewAt).getTime() - Date.now()) / DAY_IN_MS);

  if (diff <= 0) return "revisar hoje";
  if (diff === 1) return "revisar amanhã";
  return `revisar em ${diff} dias`;
}

function getMasteryLabel(masteryScore: number) {
  if (masteryScore <= 3) return "frágil";
  if (masteryScore <= 6) return "em consolidação";
  return "mais firme";
}
