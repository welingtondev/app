import Link from "next/link";
import { CheckCircle2, CircleDashed, Clock3, Plus, Radar, Sparkles, Target, Zap } from "lucide-react";
import { type AttentionMission, selectNextMission } from "@/lib/attention";
import { createClient } from "@/utils/supabase/server";

export default async function MissionsScreen() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let missions: AttentionMission[] = [];

  if (user) {
    const { data } = await supabase
      .from("missions")
      .select("id, title, description, xp_reward, status, mission_type, due_date, priority, subject")
      .eq("user_id", user.id)
      .order("status", { ascending: true })
      .order("priority", { ascending: false })
      .order("created_at", { ascending: false });

    missions = data || [];
  }

  const activeMissions = missions.filter((mission) => mission.status !== "completed");
  const completedMissions = missions.filter((mission) => mission.status === "completed");
  const nextMission = selectNextMission(activeMissions);

  return (
    <div className="max-w-6xl mx-auto space-y-12 py-8">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between bg-white/40 backdrop-blur-md p-10 rounded-[3rem] border border-white/60 shadow-sm">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20">
            <Radar className="w-3 h-3 text-accent" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-accent">Radar Ativo</span>
          </div>
          <h1 className="text-4xl font-study font-bold text-text-primary tracking-tight">
            Navegue pelas suas Missões.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-text-auxiliary font-medium opacity-80">
            Foque no que importa agora. O Atennav prioriza o que é estratégico para você vencer a inércia.
          </p>
        </div>

        <Link 
          href="/missions/new" 
          className="bg-text-primary text-bg-primary px-8 py-5 rounded-2xl font-study font-bold text-lg shadow-xl shadow-text-primary/10 hover:scale-[1.02] transition-all flex items-center gap-3"
        >
          <Plus className="w-5 h-5" />
          Nova Missão
        </Link>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SummaryCard icon={<Target className="w-5 h-5 text-blue-500" />} title="Missões ativas" value={String(activeMissions.length)} />
        <SummaryCard icon={<Zap className="w-5 h-5 text-amber-500" />} title="Próxima Prioridade" value={nextMission?.title?.slice(0, 20) || "Radar Limpo"} />
        <SummaryCard icon={<CheckCircle2 className="w-5 h-5 text-emerald-500" />} title="Concluídas" value={String(completedMissions.length)} />
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-4">
            <h2 className="text-xl font-study font-bold text-text-primary flex items-center gap-3">
              <Plus className="w-5 h-5 text-accent" />
              Lista de Foco
            </h2>
          </div>

          <div className="space-y-4">
            {activeMissions.length > 0 ? (
              activeMissions.map((mission, index) => (
                <div
                  key={mission.id}
                  className={`relative group bg-white/40 backdrop-blur-md rounded-[2rem] p-8 border transition-all hover:bg-white/60 ${
                    nextMission?.id === mission.id
                      ? "border-accent/40 shadow-xl shadow-accent/5 ring-1 ring-accent/20"
                      : "border-white/60 shadow-sm"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-4 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {nextMission?.id === mission.id ? (
                          <span className="px-3 py-1 rounded-lg bg-accent text-white text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-accent/20">Prioridade Máxima</span>
                        ) : (
                          <span className="px-3 py-1 rounded-lg bg-bg-primary text-text-auxiliary text-[10px] font-bold uppercase tracking-widest border border-text-primary/5">Fila {index + 1}</span>
                        )}
                        <span className="px-3 py-1 rounded-lg bg-white/40 text-text-auxiliary text-[10px] font-bold uppercase tracking-widest border border-text-primary/5">{mission.mission_type}</span>
                      </div>
                      <div>
                        <h3 className="text-2xl font-study font-bold text-text-primary tracking-tight">{mission.title}</h3>
                        <p className="mt-2 text-sm text-text-auxiliary leading-relaxed font-medium opacity-80">
                          {mission.description || "Inicie esta missão para ganhar clareza agora."}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="bg-bg-secondary/40 p-4 rounded-2xl border border-text-primary/5 text-right min-w-[100px]">
                        <p className="text-xl font-study font-bold text-accent">+{mission.xp_reward}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-text-auxiliary opacity-40">XP Reward</p>
                      </div>
                      <button className="w-12 h-12 bg-text-primary text-bg-primary rounded-xl flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all">
                        <Plus className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white/20 backdrop-blur-md rounded-[2.5rem] border border-dashed border-text-primary/10 p-16 text-center">
                <CircleDashed className="mx-auto h-12 w-12 text-text-auxiliary opacity-20 animate-spin-slow" />
                <p className="mt-6 text-xl font-study font-bold text-text-primary">Seu radar está limpo.</p>
                <p className="mt-2 text-sm text-text-auxiliary font-medium opacity-60">
                  Crie uma nova missão guiada para retomar o controle.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white/40 backdrop-blur-md p-10 rounded-[3rem] border border-white/60 shadow-sm space-y-6">
            <h2 className="text-xl font-study font-bold text-text-primary flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-accent" />
              Checklist de Foco
            </h2>
            <div className="space-y-4">
              <MethodItem number="1" text="Escopo de 15 a 25 min (Máxima Retenção)." />
              <MethodItem number="2" text="Defina o que começa agora, não o fim." />
              <MethodItem number="3" text="Colete insights com o Assistente Pilot." />
            </div>
          </div>

          <div className="bg-white/40 backdrop-blur-md p-10 rounded-[3rem] border border-white/60 shadow-sm space-y-6">
            <h2 className="text-xl font-study font-bold text-text-primary flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              Recorde de Clareza
            </h2>
            <div className="space-y-3">
              {completedMissions.length > 0 ? (
                completedMissions.slice(0, 5).map((mission) => (
                  <div key={mission.id} className="flex items-center justify-between p-4 bg-white/40 rounded-2xl border border-white/60 group hover:bg-white transition-colors">
                    <span className="text-sm font-bold text-text-primary opacity-80 line-through group-hover:no-underline">{mission.title}</span>
                    <span className="text-xs font-study font-bold text-emerald-600">+{mission.xp_reward} XP</span>
                  </div>
                ))
              ) : (
                <p className="text-xs font-medium text-text-auxiliary opacity-60 text-center py-4 italic">Sem conquistas recentes.</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({ title, value, icon }: { title: string; value: string; icon: any }) {
  return (
    <div className="bg-white/40 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/60 shadow-sm">
      <div className="flex items-center gap-4 mb-3">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-inner">
          {icon}
        </div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-text-auxiliary opacity-70">{title}</p>
      </div>
      <p className="text-2xl font-study font-bold text-text-primary truncate">{value}</p>
    </div>
  );
}

function MethodItem({ number, text }: { number: string; text: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-6 h-6 bg-accent/10 rounded-lg flex items-center justify-center text-[10px] font-study font-bold text-accent mt-0.5">
        {number}
      </div>
      <p className="text-sm font-medium text-text-auxiliary leading-relaxed">{text}</p>
    </div>
  );
}
