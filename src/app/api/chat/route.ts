import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import { chatWithAIProduction } from "@/lib/ai-service";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new NextResponse("Não autorizado", { status: 401 });

    const { messages, mood, battery } = await req.json();

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, interests, plan_type")
      .eq("id", user.id)
      .single();

    // 1. Execução de Elite com Parâmetros Estruturados
    const response = await chatWithAIProduction({
        message: messages[messages.length - 1]?.content || "",
        userId: user.id,
        context: {
            userName: profile?.full_name?.split(" ")[0] || "Wellington",
            batteryLevel: battery,
            interests: profile?.interests || [],
            currentMission: "Missão em andamento", // Poderia buscar dinamicamente
            lastTopic: "Seu estudo atual"
        },
        history: messages.slice(0, -1)
    });

    const assistantMessage = { role: "assistant", content: response.content };

    // 2. Persistência de Histórico em Segundo Plano
    try {
      const updatedMessages = [...messages, assistantMessage];
      const { data: conv } = await supabase.from("tutor_conversations").select("id").eq("user_id", user.id).single();
      if (conv) {
        await supabase.from("tutor_conversations").update({ messages: updatedMessages, updated_at: new Date().toISOString() }).eq("id", conv.id);
      } else {
        await supabase.from("tutor_conversations").insert({ user_id: user.id, messages: updatedMessages });
      }
    } catch (dbErr) { console.error("Database persistent fail:", dbErr); }

    // 3. Resposta Final para a UI
    return NextResponse.json(assistantMessage);

  } catch (error: any) {
    console.error("🔥 ERRO CRÍTICO NA ROTA PILOT:", error.message);
    
    // Tratamento de Rate Limit do Provedor ou do Usuário
    if (error.message.includes("Rate limit exceeded")) {
        return NextResponse.json({ 
            error: "Limite diário atingido.", 
            details: "Você atingiu seu limite de mensagens para o plano atual." 
        }, { status: 429 });
    }

    return NextResponse.json({ 
      error: "O Pilot encontrou um obstáculo.", 
      details: error.message 
    }, { status: 500 });
  }
}
