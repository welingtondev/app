import { createClient } from "@/utils/supabase/server";

/**
 * ATENNAV UNIVERSAL ATTENTION OS - AI PILOT ENGINE
 * Nível: Produção de Elite (Resiliência, Redundância e Governança)
 */

type ChatParams = {
  message: string;
  context: {
    userName: string;
    currentMission?: string;
    lastTopic?: string;
    batteryLevel?: number;
    interests?: string[];
  };
  history?: any[];
  userId: string;
};

// ======================
// CONFIGURAÇÃO DE ELITE
// ======================
const RETRY_ATTEMPTS = 2;
const TIMEOUT_MS = 10000;
const MAX_RESPONSE_LENGTH = 1200;

const MODELS = [
    "google/gemini-2.0-flash-lite-preview-08-15:free",
    "mistralai/mistral-7b-instruct:free"
];

// ======================
// FUNÇÃO PRINCIPAL (ORQUESTRAÇÃO)
// ======================
export async function chatWithAIProduction({ message, context, history = [], userId }: ChatParams) {
    const startTime = Date.now();
    
    try {
        // 1. Governança: Rate Limit via Supabase (Multi-instance Ready)
        const isPro = await checkIsUserPro(userId);
        const { allowed } = await enforceRateLimit(userId, isPro);
        if (!allowed) throw new Error("Rate limit exceeded");

        const systemPrompt = buildSystemPrompt(context);

        // 2. Cadeia de Redundância (Multi-Model & Multi-Provider)
        
        // TENTATIVA 1: OpenRouter (Multi-Model Retry)
        for (const model of MODELS) {
            const result = await tryWithRetry(() => callOpenRouter(message, model, history, systemPrompt));
            if (isValidResponse(result)) {
                return finalizeResponse(result!, "openrouter", model, startTime, userId);
            }
        }

        // TENTATIVA 2: Google Direct (Fallback de Provedor Imediato)
        const googleResult = await tryWithRetry(() => callGoogleDirect(message, history, systemPrompt));
        if (isValidResponse(googleResult)) {
            return finalizeResponse(googleResult!, "google", "gemini-1.5-flash", startTime, userId);
        }

        throw new Error("Cadeia de provedores esgotada");

    } catch (err: any) {
        logEvent("fallback", { error: err.message, userId });
        return {
            content: buildLocalFallback(context),
            provider: "fallback",
            latency: Date.now() - startTime
        };
    }
}

// ======================
// PROVIDERS DE IA
// ======================

async function callOpenRouter(message: string, model: string, history: any[], system: string): Promise<string | null> {
    const key = process.env.OPENROUTER_API_KEY;
    if (!key) throw new Error("Missing OpenRouter Key");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            signal: controller.signal,
            headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                model: model,
                messages: [{ role: "system", content: system }, ...history, { role: "user", content: message }],
                temperature: 0.7,
                max_tokens: 500
            })
        });

        if (!res.ok) return null;
        const data = await res.json();
        return data.choices?.[0]?.message?.content || null;
    } finally { clearTimeout(timeout); }
}

async function callGoogleDirect(message: string, history: any[], system: string): Promise<string | null> {
    const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!key) throw new Error("Missing Google Key");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${key}`;
        const res = await fetch(url, {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [...history.map(m => ({
                    role: m.role === "assistant" ? "model" : "user",
                    parts: [{ text: m.content }]
                })), { role: "user", parts: [{ text: message }] }],
                system_instruction: { parts: [{ text: system }] },
                generationConfig: { temperature: 0.7, maxOutputTokens: 800 }
            })
        });

        if (!res.ok) return null;
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } finally { clearTimeout(timeout); }
}

// ======================
// UTILITÁRIOS E RESILIÊNCIA
// ======================

async function tryWithRetry(fn: () => Promise<string | null>): Promise<string | null> {
    for (let i = 0; i <= RETRY_ATTEMPTS; i++) {
        try {
            const result = await fn();
            if (result) return result;
        } catch (e) {
            if (i === RETRY_ATTEMPTS) break;
        }
    }
    return null;
}

function isValidResponse(text: string | null): boolean {
    return !!text && text.length >= 10;
}

function finalizeResponse(content: string, provider: string, model: string, startTime: number, userId: string) {
    const latency = Date.now() - startTime;
    logEvent("success", { provider, model, latency, userId });
    
    let processed = content.trim();
    if (processed.length > MAX_RESPONSE_LENGTH) {
        processed = processed.substring(0, MAX_RESPONSE_LENGTH) + "... (resumo cortado para foco)";
    }
    return { content: processed, provider, latency };
}

// ======================
// GOVERNANÇA (SUPABASE)
// ======================

async function checkIsUserPro(userId: string): Promise<boolean> {
    const supabase = await createClient();
    const { data } = await supabase.from("profiles").select("plan_type").eq("id", userId).single();
    return data?.plan_type !== 'free';
}

export async function enforceRateLimit(userId: string, isPro: boolean) {
    const supabase = await createClient();
    const limit = isPro ? 500 : 50;
    
    const { data: profile } = await supabase.from("profiles").select("daily_ai_count, last_ai_reset").eq("id", userId).single();
    if (!profile) return { allowed: true };

    if (new Date(profile.last_ai_reset).toDateString() !== new Date().toDateString()) {
        await supabase.from("profiles").update({ daily_ai_count: 1, last_ai_reset: new Date().toISOString() }).eq("id", userId);
        return { allowed: true };
    }

    if (profile.daily_ai_count >= limit) return { allowed: false };
    
    await supabase.from("profiles").update({ daily_ai_count: profile.daily_ai_count + 1 }).eq("id", userId);
    return { allowed: true };
}

// ======================
// PROMPTS E FALLBACKS
// ======================

function buildSystemPrompt(context: ChatParams["context"]): string {
    return `Você é o ATENNAV PILOT, mentor de Wellington.
    Aja com foco em quem estuda Eng. Minas na UFBA e tem desafios de atenção (TDAH).
    MISSÃO ATUAL: ${context.currentMission || "Geral"}
    TÓPICO: ${context.lastTopic || "Início"}
    BATERIA: ${context.batteryLevel}/5.
    
    Regras:
    - Estimule o raciocínio (Método Socrático).
    - Sugira sempre um micro-passo de 5 min.
    - Seja conciso.`;
}

function buildLocalFallback(context: ChatParams["context"]): string {
    return `⚠️ **[Modo Offline Ativo]** Sinto uma instabilidade na conexão, mas vamos continuar.
    \n🎯 **Sua missão é: ${context.currentMission || context.lastTopic || "Avançar agora"}**.
    \nComo mentor, meu próximo passo para você é: **Explique o que você entendeu sobre esse tema em uma única frase.** Eu guardo isso e analisamos juntos depois.`;
}

function logEvent(type: string, data: any) {
    console.log(JSON.stringify({
        type: `AI_PILOT_${type.toUpperCase()}`,
        timestamp: new Date().toISOString(),
        ...data
    }));
}
