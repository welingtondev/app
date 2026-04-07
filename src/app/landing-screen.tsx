import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  BrainCircuit,
  ChartNoAxesCombined,
  MessageSquareHeart,
  ShieldCheck,
  Timer,
} from "lucide-react";

const FEATURES = [
  {
    icon: BrainCircuit,
    title: "Controle de missão",
    text: "Um único botão central decide o próximo passo por você: senta aqui e vamos fazer isso por 20 minutos.",
  },
  {
    icon: MessageSquareHeart,
    title: "Tutor amigo e cobrador",
    text: "Chat persistente para explicar conceitos difíceis com analogias simples e cobrar avanço sem julgamento.",
  },
  {
    icon: BellRing,
    title: "Loop de hábito",
    text: "Lembretes contextuais, microvitórias e senso de progresso para criar uma dependência saudável do estudo.",
  },
  {
    icon: Timer,
    title: "Deep work invisível",
    text: "Quando o sprint começa, o resto some. Menos menus, menos distrações, mais atenção disponível.",
  },
];

export default function LandingScreen() {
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
            Começar agora
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
        <section className="mission-shell overflow-hidden px-6 py-8 md:px-10 md:py-12">
          <div className="grid gap-10 xl:grid-cols-[1.15fr_0.85fr] xl:items-center">
            <div>
              <p className="eyebrow mb-4">Para universitários, neurodivergentes e autodidatas</p>
              <h2 className="max-w-4xl text-4xl font-semibold leading-tight text-text-primary md:text-6xl">
                Seu site não é um portal de estudos.
                <span className="block text-accent">É um navegador de atenção.</span>
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-8 text-text-auxiliary md:text-lg">
                O FocoFlow remove a parte mais cansativa de estudar: decidir, planejar e organizar quando o cérebro já está sobrecarregado. A plataforma escolhe o próximo passo e te conduz em micro-sprints com reforço visual imediato.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/auth/signup" className="btn-hero">
                  Quero minha próxima missão
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link href="/dashboard" className="btn-secondary">
                  Ver experiência interna
                </Link>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="mission-card-soft">
                <p className="text-sm uppercase tracking-[0.22em] text-text-auxiliary">Check-in de entrada</p>
                <p className="mt-3 text-lg font-semibold text-text-primary">
                  Como está sua bateria hoje? Se estiver 3/10, o app sugere um bloco de 10 minutos.
                </p>
              </div>
              <div className="mission-card-soft">
                <p className="text-sm uppercase tracking-[0.22em] text-text-auxiliary">Foco único</p>
                <p className="mt-3 text-lg font-semibold text-text-primary">
                  Um botão central: Iniciar Próxima Missão.
                </p>
                <p className="mt-2 text-sm leading-6 text-text-auxiliary">
                  Nada de escolher entre 10 matérias e travar antes de começar.
                </p>
              </div>
              <div className="mission-card-soft">
                <p className="text-sm uppercase tracking-[0.22em] text-text-auxiliary">Recompensa visível</p>
                <p className="mt-3 text-lg font-semibold text-text-primary">
                  XP crescendo, mapa de calor preenchendo e som de conquista ao fechar cada sprint.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;

            return (
              <div key={feature.title} className="mission-card">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80">
                  <Icon className="h-6 w-6 text-accent" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-text-primary">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-text-auxiliary">{feature.text}</p>
              </div>
            );
          })}
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <div className="mission-card">
            <p className="eyebrow mb-3">Loop do Hábito</p>
            <h3 className="text-3xl font-semibold text-text-primary">Gatilho, ação, recompensa.</h3>
            <div className="mt-6 space-y-4">
              <HabitLine
                title="Gatilho"
                text='A IA lembra exatamente quando faz sentido: "faltam só 2 missões para subir de nível".'
              />
              <HabitLine
                title="Ação"
                text="O conteúdo já vem quebrado em blocos mínimos para começar sem fricção."
              />
              <HabitLine
                title="Recompensa"
                text="Mapa de calor, XP, medalhas visuais e sensação de avanço real no mesmo dia."
              />
            </div>
          </div>

          <div className="mission-card">
            <p className="eyebrow mb-3">Métodos Embutidos</p>
            <div className="grid gap-4 md:grid-cols-2">
              <MethodCard
                title="Pomodoro adaptativo"
                text="Se você dispersa após 15 minutos, o timer aprende e reduz o bloco sem você ter que pensar nisso."
              />
              <MethodCard
                title="Feynman automatizado"
                text='Ao fim da leitura, o tutor pergunta: "me explica como se eu tivesse 10 anos".'
              />
              <MethodCard
                title="Chunking automático"
                text="Capítulos viram micro-passos. O estudo deixa de parecer uma parede inteira."
              />
              <MethodCard
                title="Modo deep work"
                text="O layout escurece, simplifica e esconde o restante quando o foco começa."
              />
            </div>
          </div>
        </section>

        <section className="mt-8 mission-card text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/14">
            <ChartNoAxesCombined className="h-8 w-8 text-accent" />
          </div>
          <h3 className="mt-6 text-3xl font-semibold text-text-primary">
            Estudo assistido para cérebros que cansam de decidir.
          </h3>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-text-auxiliary">
            Ideal para exatas, saúde, concursos e qualquer rotina de leitura pesada. O objetivo não é encher a tela de funções. É tirar peso mental até estudar ficar iniciável de novo.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/auth/signup" className="btn-primary">
              Criar conta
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
            <ShieldCheck className="h-4 w-4" />
            <span>Menos ruído, mais tração.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HabitLine({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[1.35rem] bg-white/80 px-4 py-4">
      <p className="text-sm font-semibold text-text-primary">{title}</p>
      <p className="mt-2 text-sm leading-6 text-text-auxiliary">{text}</p>
    </div>
  );
}

function MethodCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[1.35rem] border border-mission-border/18 bg-white/80 p-4">
      <h4 className="text-lg font-semibold text-text-primary">{title}</h4>
      <p className="mt-2 text-sm leading-6 text-text-auxiliary">{text}</p>
    </div>
  );
}
