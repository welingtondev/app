export interface AttentionMission {
  id: string;
  title: string;
  description: string | null;
  xp_reward: number;
  status: string;
  mission_type: string;
  due_date: string | null;
  priority: number;
  subject?: string | null;
}

export interface AttentionProfile {
  full_name?: string | null;
  xp?: number | null;
  level?: number | null;
  interests?: string[] | null;
  plan_type?: 'free' | 'pro' | 'premium';
}

export interface StudyLogEntry {
  created_at: string;
  duration_minutes: number;
  subject: string;
  topic?: string | null;
  notes?: string | null;
}

export interface AttentionReviewTarget {
  subject: string;
  topic: string;
  prompt: string;
  dueLabel: string;
  masteryLabel: string;
}

export interface AttentionAutopilotTarget {
  kind: "mission" | "review";
  title: string;
  description: string;
  subject: string;
  prompt: string;
  chunks: string[];
  ctaLabel: string;
  urgencyLabel: string;
  mission: AttentionMission | null;
}

export interface AdaptiveSessionPlan {
  focusMinutes: number;
  breakMinutes: number;
  label: string;
  reason: string;
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function selectNextMission(missions: AttentionMission[]) {
  return [...missions]
    .sort((a, b) => getMissionScore(b) - getMissionScore(a))[0] ?? null;
}

export function getMissionScore(mission: AttentionMission) {
  const priorityScore = mission.priority * 100;
  const dueDateScore = mission.due_date ? getDueDateUrgency(mission.due_date) : 0;
  const typeBonus =
    mission.mission_type === "challenge"
      ? 18
      : mission.mission_type === "study"
        ? 12
        : mission.mission_type === "daily"
          ? 9
          : 6;

  return priorityScore + dueDateScore + typeBonus + Math.min(mission.xp_reward, 40);
}

export function getAdaptiveSessionPlan(
  averageMinutes: number,
  batteryLevel = 6,
): AdaptiveSessionPlan {
  if (batteryLevel <= 3) {
    return {
      focusMinutes: 10,
      breakMinutes: 3,
      label: "Missão de aquecimento",
      reason: "Sua bateria está baixa. Vamos destravar com um sprint curto.",
    };
  }

  if (averageMinutes <= 15 || batteryLevel <= 5) {
    return {
      focusMinutes: 15,
      breakMinutes: 5,
      label: "Pomodoro adaptativo 15/5",
      reason: "Seu padrão sugere blocos rápidos para manter tração sem fadiga.",
    };
  }

  if (averageMinutes >= 35 && batteryLevel >= 8) {
    return {
      focusMinutes: 30,
      breakMinutes: 5,
      label: "Deep work assistido 30/5",
      reason: "Seu histórico suporta um bloco mais longo com pausa curta.",
    };
  }

  return {
    focusMinutes: 20,
    breakMinutes: 5,
    label: "Foco guiado 20/5",
    reason: "É o melhor equilíbrio entre avanço real e baixa fricção para hoje.",
  };
}

export function getBatteryMessage(level: number) {
  if (level <= 3) {
    return "Bateria baixa detectada. Hoje vale mais sentar do que performar.";
  }

  if (level <= 6) {
    return "Energia mediana. Vamos manter leve, clara e sem excesso de escolhas.";
  }

  if (level <= 8) {
    return "Boa energia. Dá para encaixar uma missão principal e fechar com revisão.";
  }

  return "Bateria alta. Excelente momento para atacar a missão mais densa do dia.";
}

export function getDailyHeatmap(logs: StudyLogEntry[], days = 7) {
  const now = new Date();

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(now.getTime() - (days - index - 1) * DAY_IN_MS);
    const key = date.toISOString().slice(0, 10);
    const minutes = logs
      .filter((log) => log.created_at.slice(0, 10) === key)
      .reduce((sum, log) => sum + log.duration_minutes, 0);

    return {
      key,
      label: date.toLocaleDateString("pt-BR", { weekday: "short" }),
      minutes,
      intensity:
        minutes >= 90 ? "forte" : minutes >= 45 ? "media" : minutes >= 15 ? "leve" : "vazia",
    };
  });
}

export function getHabitReminder(
  profile: AttentionProfile | null,
  nextMission: AttentionMission | null,
) {
  const level = profile?.level ?? 1;
  const xp = profile?.xp ?? 0;
  const xpForNextLevel = level * 100;
  const xpRemaining = Math.max(xpForNextLevel - xp, 0);
  const missionXP = nextMission?.xp_reward ?? 10;
  const missionsToLevelUp = Math.max(Math.ceil(xpRemaining / missionXP), 1);
  const subject = nextMission?.subject || nextMission?.title || "sua matéria";

  return `Faltam só ${missionsToLevelUp} missões para você subir para o nível ${level + 1} em ${subject}.`;
}

export function getMissionChunks(mission: AttentionMission | null) {
  if (!mission) {
    return [
      "Escolha um tema e reduza o escopo para uma única meta de 20 minutos.",
      "Separe material, água e cronômetro antes de começar.",
      "Feche com uma explicação em voz alta do que ficou claro.",
    ];
  }

  const subject = mission.subject || "o conteúdo";
  const title = mission.title;

  return [
    `Aqueça em 2 minutos: abra ${subject} e destaque o que realmente cai em "${title}".`,
    "Sprint principal: leia ou resolva só a menor parte que gera avanço concreto agora.",
    "Fechamento Feynman: explique em linguagem simples o que acabou de absorver.",
  ];
}

export function getFeynmanPrompt(mission: AttentionMission | null) {
  const topic = mission?.subject || mission?.title || "o tema estudado agora";
  return `Me explica ${topic} como se eu tivesse 10 anos. Onde ainda travou?`;
}

export function getAutopilotTarget(params: {
  missions: AttentionMission[];
  dueReviews: AttentionReviewTarget[];
}) {
  const inProgressMission =
    [...params.missions]
      .filter((mission) => mission.status === "in_progress")
      .sort((a, b) => getMissionScore(b) - getMissionScore(a))[0] ?? null;

  if (inProgressMission) {
    return {
      kind: "mission",
      title: inProgressMission.title,
      description:
        inProgressMission.description ||
        "Você já estava em movimento aqui. O caminho mais leve é continuar exatamente deste ponto.",
      subject: inProgressMission.subject || inProgressMission.title,
      prompt: getFeynmanPrompt(inProgressMission),
      chunks: getMissionChunks(inProgressMission),
      ctaLabel: "Continuar agora",
      urgencyLabel: "Missão em andamento",
      mission: inProgressMission,
    } satisfies AttentionAutopilotTarget;
  }

  const priorityMission = selectNextMission(params.missions);
  const urgentReview = params.dueReviews[0];

  if (urgentReview && (!priorityMission || priorityMission.priority <= 3)) {
    return {
      kind: "review",
      title: `Revisão Feynman: ${urgentReview.topic}`,
      description: `Sua lacuna mais urgente agora está em ${urgentReview.topic}. Uma revisão curta aqui reduz esquecimento e recupera tração.`,
      subject: urgentReview.subject,
      prompt: urgentReview.prompt,
      chunks: [
        `Abra somente o trecho ligado a ${urgentReview.topic}.`,
        "Passe 10 a 15 minutos revisando sem expandir para outros temas.",
        `Feche respondendo: ${urgentReview.prompt}`,
      ],
      ctaLabel: "Iniciar agora",
      urgencyLabel: `${urgentReview.dueLabel} • ${urgentReview.masteryLabel}`,
      mission: null,
    } satisfies AttentionAutopilotTarget;
  }

  if (priorityMission) {
    return {
      kind: "mission",
      title: priorityMission.title,
      description:
        priorityMission.description ||
        "Seu próximo passo já foi reduzido ao menor bloco que gera progresso real hoje.",
      subject: priorityMission.subject || priorityMission.title,
      prompt: getFeynmanPrompt(priorityMission),
      chunks: getMissionChunks(priorityMission),
      ctaLabel: "Iniciar agora",
      urgencyLabel: priorityMission.due_date ? "Modo SOS ativo" : "Próxima missão",
      mission: priorityMission,
    } satisfies AttentionAutopilotTarget;
  }

  return {
    kind: "review",
    title: "Aquecimento de foco",
    description:
      "Sem missão urgente no radar. Comece por um bloco curto de revisão guiada para sair da inércia.",
    subject: "Estudo guiado",
    prompt: "O que você já sabe sobre o tema que mais precisa revisar hoje?",
    chunks: [
      "Escolha apenas um tema que esteja te perseguindo mentalmente.",
      "Revise por 10 minutos sem abrir novas abas nem novas matérias.",
      "Explique em voz alta o que ficou claro e o que ainda está frágil.",
    ],
    ctaLabel: "Começar bloco curto",
    urgencyLabel: "Aquecimento",
    mission: null,
  } satisfies AttentionAutopilotTarget;
}

export function getTopSubjects(logs: StudyLogEntry[]) {
  const totals = new Map<string, number>();

  for (const log of logs) {
    totals.set(log.subject, (totals.get(log.subject) ?? 0) + log.duration_minutes);
  }

  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([subject, minutes]) => ({ subject, minutes }));
}

function getDueDateUrgency(dueDate: string) {
  const diffInDays = Math.ceil((new Date(dueDate).getTime() - Date.now()) / DAY_IN_MS);

  if (diffInDays <= 0) return 140;
  if (diffInDays <= 1) return 110;
  if (diffInDays <= 3) return 75;
  if (diffInDays <= 7) return 40;
  return 10;
}
