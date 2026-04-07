import Link from "next/link";
import type { ReactNode } from "react";
import {
  AlertCircle,
  Compass,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Target,
} from "lucide-react";
import { signOut } from "@/actions";
import { createClient } from "@/utils/supabase/server";

export default async function AppShell({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const firstName =
    user?.user_metadata?.full_name?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "Explorador";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[290px_1fr]">
      <aside className="glass-panel border-b border-mission-border/20 px-5 py-5 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r lg:px-6 lg:py-7">
        <div className="flex h-full flex-col gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow mb-3">FocoFlow</p>
              <h1 className="text-2xl font-semibold text-text-primary">Navegador de Atenção</h1>
              <p className="mt-2 text-sm leading-6 text-text-auxiliary">
                Menos decisão. Mais tração. Uma missão por vez.
              </p>
            </div>
            <Link href="/missions/new" className="btn-secondary !px-3 !py-3 lg:hidden">
              <Plus className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-[1.6rem] border border-white/60 bg-white/75 p-4 shadow-[0_16px_35px_rgba(47,62,78,0.08)]">
            <p className="text-sm text-text-auxiliary">Check-in rápido</p>
            <p className="mt-2 text-lg font-semibold text-text-primary">
              {firstName}, hoje a plataforma já escolheu a próxima direção.
            </p>
            <p className="mt-2 text-sm leading-6 text-text-auxiliary">
              Se bater dúvida, abra o tutor. Se bater ansiedade, comece pelo sprint curto.
            </p>
          </div>

          <nav className="grid gap-2">
            <NavLink href="/dashboard" icon={<LayoutDashboard className="h-5 w-5" />}>
              Controle de missão
            </NavLink>
            <NavLink href="/missions" icon={<Target className="h-5 w-5" />}>
              Radar de missões
            </NavLink>
            <NavLink href="/chat" icon={<MessageSquare className="h-5 w-5" />}>
              Tutor amigo e cobrador
            </NavLink>
            <NavLink href="/sos" icon={<AlertCircle className="h-5 w-5" />}>
              Modo SOS
            </NavLink>
          </nav>

          <div className="hidden rounded-[1.6rem] border border-mission-border/18 bg-[linear-gradient(145deg,rgba(255,255,255,0.9),rgba(234,241,246,0.72))] p-4 lg:block">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-accent/12 p-3">
                <Compass className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">Modo Deep Work</p>
                <p className="text-sm text-text-auxiliary">O timer escurece o resto e puxa seu foco para o centro.</p>
              </div>
            </div>
          </div>

          <div className="mt-auto rounded-[1.6rem] border border-white/60 bg-white/75 p-4 shadow-[0_16px_35px_rgba(47,62,78,0.08)]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-xp-bar text-sm font-semibold text-white">
                {user?.email?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-text-primary">{user?.email}</p>
                <p className="text-xs uppercase tracking-[0.14em] text-text-auxiliary">
                  sessão protegida
                </p>
              </div>
            </div>

            <form action={signOut} className="mt-4">
              <button type="submit" className="btn-secondary w-full justify-center">
                <LogOut className="mr-2 h-4 w-4" />
                Sair
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="px-4 py-5 md:px-6 lg:px-10 lg:py-8">{children}</main>
    </div>
  );
}

function NavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-[1.1rem] border border-transparent px-4 py-3 text-sm font-medium text-text-primary hover:border-mission-border/20 hover:bg-white/70"
    >
      <span className="text-accent">{icon}</span>
      <span>{children}</span>
    </Link>
  );
}
