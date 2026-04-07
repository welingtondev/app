import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CheckCheck,
  ChevronRight,
  Clock3,
  Flame,
  LayoutDashboard,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";

const BENEFITS = [
  {
    icon: Clock3,
    title: "Micro-sprints adaptativas",
    text: "O estudo se ajusta ao seu ritmo e à sua energia, em vez de exigir disciplina perfeita todo dia.",
  },
  {
    icon: Target,
    title: "Chega de paralisia de decisão",
    text: "O app escolhe o próximo passo e reduz o esforço mental de começar quando você já está cansado.",
  },
  {
    icon: Sparkles,
    title: "Progresso visível de verdade",
    text: "XP, revisões, streak e ganhos de retenção deixam claro que você está avançando de fato.",
  },
];

const METHODS = [
  {
    icon: BrainCircuit,
    title: "O timer que aprende com você",
    text: "Seu foco não precisa caber num modelo rígido. O tempo ideal vai se adaptando ao seu padrão real.",
  },
  {
    icon: LayoutDashboard,
    title: "Transforme livros em micro-passos",
    text: "Capítulos pesados viram blocos simples, curtos e iniciáveis para reduzir a trava antes do estudo.",
  },
  {
    icon: MessageSquareHeart,
    title: "Domine o conteúdo explicando",
    text: "O tutor provoca entendimento real, pede explicações simples e detecta lacunas antes da prova.",
  },
  {
    icon: ShieldCheck,
    title: "Interface anti-distração",
    text: "Quando a missão começa, a plataforma simplifica a tela e preserva só o que ajuda você a continuar.",
  },
];

const TESTIMONIALS = [
  {
    name: "Marina, Medicina",
    quote:
      "Eu perdia muito tempo pensando por onde começar. Agora eu entro, continuo a missão e estudo antes de ter tempo de desistir.",
  },
  {
    name: "Caio, Engenharia",
    quote:
      "O tutor me força a entender em vez de decorar. Foi a primeira vez que consegui revisar cálculo sem me afogar em conteúdo.",
  },
  {
    name: "Rafaela, Concursos",
    quote:
      "O mapa de progresso e as missões curtas me deram constância. Parei de depender de motivação para estudar.",
  },
];

const AUTHORITIES = ["USP", "UFMG", "UNICAMP", "ENEM", "Residência", "Concursos"];

export default function LandingV2Screen() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
        <div>
          <p className="eyebrow mb-3">FocoFlow</p>
          <h1 className="text-xl font-semibold text-text-primary md:text-2xl">Navegador de Atenção</h1>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="btn-secondary">
            Entrar
          </Link>
          <Link href="/auth/signup" className="btn-primary">
            Criar conta
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-20 md:px-8">
        <section className="mission-shell overflow-hidden px-6 py-8 md:px-10 md:py-12">
          <div className="grid gap-10 xl:grid-cols-[1.08fr_0.92fr] xl:items-center">
            <div className="max-w-3xl">
              <p className="eyebrow mb-4">Para universitários, TDAH, concurseiros e autodidatas</p>
              <h2 className="text-4xl font-semibold leading-tight text-text-primary md:text-6xl">
                Pare de gastar energia decidindo o que estudar.
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-text-auxiliary">
                Cansado de quebrar a cabeça decidindo o que estudar? O FocoFlow assume o planejamento.
                Sente-se, foque e veja seu progresso em micro-sprints rápidos.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/auth/signup" className="btn-hero">
                  Quero minha próxima missão (Grátis)
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link href="#produto" className="btn-secondary">
                  Ver como funciona
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                <span className="chip chip-accent">Comece em menos de 10 segundos</span>
                <span className="chip">Tutor Feynman com memória</span>
                <span className="chip">Modo SOS para provas próximas</span>
              </div>
            </div>

            <div className="rounded-[2rem] border border-mission-border/20 bg-white/78 p-4 shadow-[0_22px_60px_rgba(47,62,78,0.08)] backdrop-blur">
              <div className="rounded-[1.6rem] border border-mission-border/16 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(245,243,238,0.94))] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.22em] text-text-auxiliary">
                    Continuar de onde parou
                  </span>
                  <span className="rounded-full bg-accent/14 px-3 py-1 text-xs font-semibold text-[#9a6d1a]">
                    Física • hoje
                  </span>
                </div>

                <div className="mt-5 rounded-[1.35rem] border border-mission-border/14 bg-white/90 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-text-primary">Próxima missão sugerida</p>
                      <h3 className="mt-2 text-2xl font-semibold text-text-primary">
                        Revisar Campo Elétrico em 20 minutos
                      </h3>
                    </div>
                    <div className="rounded-2xl bg-[#eef3ef] px-3 py-2 text-right">
                      <p className="text-xs uppercase tracking-[0.18em] text-text-auxiliary">XP</p>
                      <p className="text-lg font-semibold text-text-primary">+120</p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-sm text-text-auxiliary">
                      <span>Streak de hoje</span>
                      <span>4/5 micro-missões</span>
                    </div>
                    <div className="xp-bar mt-2">
                      <div className="xp-bar-fill" style={{ width: "78%" }} />
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[1.2rem] bg-[#f7f5ef] p-3">
                      <p className="text-xs uppercase tracking-[0.18em] text-text-auxiliary">Alerta de retenção</p>
                      <p className="mt-2 text-sm font-medium leading-6 text-text-primary">
                        Se você não revisar isso hoje, sua retenção cai amanhã.
                      </p>
                    </div>
                    <div className="rounded-[1.2rem] bg-[#edf4f8] p-3">
                      <p className="text-xs uppercase tracking-[0.18em] text-text-auxiliary">Tutor</p>
                      <p className="mt-2 text-sm font-medium leading-6 text-text-primary">
                        &quot;Quer começar com a parte mais fácil e ganhar tração em 10 minutos?&quot;
                      </p>
                    </div>
                  </div>

                  <div className="btn-primary mt-5 w-full">
                    Continuar agora
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <PreviewMetric label="Bateria de hoje" value="6/10" />
                  <PreviewMetric label="Lacuna ativa" value="Vetores" />
                  <PreviewMetric label="Próxima revisão" value="19h40" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 lg:grid-cols-3">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div key={benefit.title} className="mission-card">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/85">
                  <Icon className="h-6 w-6 text-accent" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-text-primary">{benefit.title}</h3>
                <p className="mt-3 text-sm leading-7 text-text-auxiliary">{benefit.text}</p>
              </div>
            );
          })}
        </section>

        <section className="mt-10 grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
          <div className="mission-card">
            <p className="eyebrow mb-4">Por que funciona</p>
            <h3 className="max-w-xl text-3xl font-semibold text-text-primary md:text-4xl">
              Métodos de elite, sem o jargão.
            </h3>
            <p className="mt-4 max-w-xl text-sm leading-7 text-text-auxiliary">
              O que há de melhor na ciência do aprendizado já vem integrado para você. Em vez de
              exigir planejamento, o app transforma tudo em ação clara e iniciável.
            </p>

            <div className="mt-8 space-y-3">
              <HabitLine
                title="1. A plataforma escolhe o próximo passo"
                text="Você não abre o app para organizar a vida. Você abre o app para começar em segundos."
              />
              <HabitLine
                title="2. O tutor valida se você realmente entendeu"
                text="Explicar em linguagem simples revela lacunas antes que elas virem ansiedade perto da prova."
              />
              <HabitLine
                title="3. O progresso fica visível e recompensador"
                text="Seu cérebro percebe avanço concreto a cada bloco fechado, e isso ajuda na constância."
              />
            </div>
          </div>

          <div className="mission-card">
            <div className="grid gap-4 md:grid-cols-2">
              {METHODS.map((method) => {
                const Icon = method.icon;

                return (
                  <div
                    key={method.title}
                    className="rounded-[1.45rem] border border-mission-border/16 bg-white/85 p-5"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f4efe4]">
                      <Icon className="h-5 w-5 text-accent" />
                    </div>
                    <h4 className="mt-4 text-lg font-semibold text-text-primary">{method.title}</h4>
                    <p className="mt-2 text-sm leading-6 text-text-auxiliary">{method.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="produto" className="mt-10 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="mission-card overflow-hidden">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow mb-3">Veja por dentro</p>
                <h3 className="text-3xl font-semibold text-text-primary">Um produto que parece leve de usar.</h3>
              </div>
              <span className="chip">Menos ruído, mais tração</span>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
              <div className="rounded-[1.45rem] border border-mission-border/16 bg-white/88 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-auxiliary">
                  Dashboard
                </p>
                <div className="mt-4 rounded-[1.2rem] bg-[#f8f6f1] p-4">
                  <p className="text-sm text-text-auxiliary">Meta de hoje</p>
                  <p className="mt-2 text-2xl font-semibold text-text-primary">
                    Fechar 2 missões e 1 revisão
                  </p>
                  <div className="xp-bar mt-4">
                    <div className="xp-bar-fill" style={{ width: "64%" }} />
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <MiniTask label="Continuar de onde parou" detail="Bioquímica • 15 min" active />
                  <MiniTask label="Revisão urgente" detail="Função renal • vence hoje" />
                  <MiniTask label="Grupo de estudo" detail="Sala de trabalho em 22 min" />
                </div>
              </div>

              <div className="rounded-[1.45rem] border border-mission-border/16 bg-[#eef4f8] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-auxiliary">
                  Tutor Feynman
                </p>
                <div className="mt-4 space-y-3">
                  <div className="chat-bubble-ai">
                    Você consegue me explicar potencial elétrico como se eu tivesse 10 anos?
                  </div>
                  <div className="chat-bubble-user ml-auto">
                    É como uma altura de energia. Quanto maior, mais força tem para mover cargas.
                  </div>
                  <div className="chat-bubble-ai">
                    Boa. Faltou ligar isso à diferença de potencial. Quer que eu faça uma analogia com água?
                  </div>
                </div>

                <div className="mt-5 rounded-[1.2rem] border border-white/70 bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-text-primary">Mapa de calor</p>
                    <span className="text-sm text-text-auxiliary">7 dias</span>
                  </div>
                  <div className="mt-3 grid grid-cols-7 gap-2">
                    {[35, 65, 20, 80, 55, 90, 45].map((value, index) => (
                      <div
                        key={`${value}-${index}`}
                        className="h-10 rounded-xl"
                        style={{
                          backgroundColor: `rgba(94, 116, 97, ${Math.max(value / 100, 0.18)})`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="mission-card">
              <p className="eyebrow mb-4">Prova social</p>
              <div className="space-y-4">
                {TESTIMONIALS.map((testimonial) => (
                  <blockquote
                    key={testimonial.name}
                    className="rounded-[1.4rem] border border-mission-border/14 bg-white/82 p-5"
                  >
                    <p className="text-sm leading-7 text-text-primary">&quot;{testimonial.quote}&quot;</p>
                    <footer className="mt-3 text-sm font-semibold text-text-auxiliary">
                      {testimonial.name}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>

            <div className="mission-card">
              <p className="eyebrow mb-4">Feito para rotinas densas</p>
              <h3 className="text-2xl font-semibold text-text-primary">
                Pensado para leitura pesada, revisão inteligente e estudo com constância.
              </h3>
              <div className="mt-5 flex flex-wrap gap-2">
                {AUTHORITIES.map((item) => (
                  <span key={item} className="chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10 mission-card text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/14">
            <Flame className="h-8 w-8 text-accent" />
          </div>
          <h3 className="mt-6 text-3xl font-semibold text-text-primary md:text-4xl">
            Acelere sua aprovação. Recupere sua atenção. Comece hoje.
          </h3>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-text-auxiliary">
            O FocoFlow existe para reduzir o peso mental de estudar sozinho. Menos organização
            manual, menos culpa por travar e mais missões claras que você realmente consegue cumprir.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/auth/signup" className="btn-primary">
              Acelerar minha aprovação
            </Link>
            <Link href="/auth/login" className="btn-secondary">
              Já tenho acesso
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-mission-border/20 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 text-sm text-text-auxiliary md:flex-row md:items-center md:justify-between md:px-8">
          <p>FocoFlow 2026</p>
          <div className="flex items-center gap-2">
            <CheckCheck className="h-4 w-4" />
            <span>Planejamento invisível, progresso visível.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HabitLine({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[1.35rem] bg-white/82 px-4 py-4">
      <p className="text-sm font-semibold text-text-primary">{title}</p>
      <p className="mt-2 text-sm leading-6 text-text-auxiliary">{text}</p>
    </div>
  );
}

function MiniTask({
  label,
  detail,
  active = false,
}: {
  label: string;
  detail: string;
  active?: boolean;
}) {
  return (
    <div
      className={`rounded-[1.1rem] border p-3 ${
        active
          ? "border-accent/35 bg-[#fff9ef]"
          : "border-mission-border/12 bg-white/78"
      }`}
    >
      <p className="text-sm font-semibold text-text-primary">{label}</p>
      <p className="mt-1 text-sm text-text-auxiliary">{detail}</p>
    </div>
  );
}

function PreviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.15rem] border border-mission-border/12 bg-white/74 px-3 py-3">
      <p className="text-xs uppercase tracking-[0.18em] text-text-auxiliary">{label}</p>
      <p className="mt-2 text-sm font-semibold text-text-primary">{value}</p>
    </div>
  );
}
