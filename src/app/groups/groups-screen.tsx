import { createStudyGroup, joinStudyGroup } from "@/actions";
import type { ReactNode } from "react";
import {
  buildGroupPreview,
  getGroupModeLabel,
  type StudyGroup,
  type StudyGroupInvite,
  type StudyGroupMember,
} from "@/lib/groups";
import { createClient } from "@/utils/supabase/server";
import { ArrowRight, DoorOpen, Plus, UsersRound } from "lucide-react";

const STATUS_MESSAGES: Record<string, string> = {
  "entrou-na-sala": "Voce entrou em uma sala de grupo com sucesso.",
  "sala-criada": "Sala criada. Agora e so compartilhar o codigo com o grupo.",
};

const ERROR_MESSAGES: Record<string, string> = {
  codigo: "Digite um codigo valido para entrar em uma sala.",
  "criar-sala": "Nao consegui criar a sala agora. Tente novamente.",
  "entrar-na-sala": "Nao consegui entrar nessa sala agora. Tente novamente.",
  "nome-da-sala": "Escolha um nome curto para a sala antes de criar.",
  "sala-nao-encontrada": "Nao encontrei nenhuma sala com esse codigo.",
};

export default async function GroupsScreen({
  error,
  status,
}: {
  error?: string;
  status?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let groups: StudyGroup[] = [];
  let members: StudyGroupMember[] = [];
  let invites: StudyGroupInvite[] = [];

  if (user) {
    const [
      { data: groupsData },
      { data: membersData },
      { data: invitesData },
    ] = await Promise.all([
      supabase
        .from("study_groups")
        .select("id, owner_id, name, focus, description, mode, access_code, created_at, updated_at")
        .order("updated_at", { ascending: false }),
      supabase
        .from("study_group_members")
        .select("group_id, user_id, display_name, role, joined_at")
        .order("joined_at", { ascending: true }),
      supabase
        .from("study_group_invites")
        .select("group_id, invited_label, invited_by, status, created_at")
        .order("created_at", { ascending: false }),
    ]);

    const allMembers = (membersData as StudyGroupMember[]) || [];
    const myGroupIds = new Set(
      allMembers.filter((member) => member.user_id === user.id).map((member) => member.group_id),
    );

    groups = ((groupsData as StudyGroup[]) || []).filter(
      (group) => group.owner_id === user.id || myGroupIds.has(group.id),
    );
    members = allMembers;
    invites = (invitesData as StudyGroupInvite[]) || [];
  }

  const rooms = groups.map((group) => buildGroupPreview({ group, members, invites }));
  const feedback = status ? STATUS_MESSAGES[status] : error ? ERROR_MESSAGES[error] : "";
  const feedbackTone = error ? "border-[#d9b6a6] bg-[#fff6f1] text-[#8b5a44]" : "border-[#c9d8c5] bg-[#f4faf3] text-[#4f6a50]";

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow mb-3">Salas de Foco</p>
          <h1 className="text-3xl font-semibold text-text-primary md:text-4xl">
            Estudar junto sem virar plataforma barulhenta.
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-text-auxiliary">
            Crie uma sala limpa, convide pessoas pelo nome e compartilhe um codigo curto para estudar ou tocar um trabalho em conjunto.
          </p>
        </div>
      </header>

      {feedback ? (
        <div className={`rounded-[1.4rem] border px-4 py-4 text-sm ${feedbackTone}`}>{feedback}</div>
      ) : null}

      <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <form action={createStudyGroup} className="mission-card space-y-5">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-bg-secondary/80 p-2.5">
              <Plus className="h-5 w-5 text-accent" />
            </div>
            <div>
              <h2 className="text-xl text-text-primary">Criar sala</h2>
              <p className="mt-1 text-sm text-text-auxiliary">
                Uma sala, um objetivo, um codigo para o grupo entrar.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nome da sala">
              <input
                name="name"
                required
                placeholder="Ex.: Fisica 2 - prova de quinta"
                className="w-full rounded-2xl border border-mission-border/18 bg-white px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
              />
            </Field>
            <Field label="Modo">
              <select
                name="mode"
                defaultValue="study"
                className="w-full rounded-2xl border border-mission-border/18 bg-white px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
              >
                <option value="study">Estudo em grupo</option>
                <option value="work">Trabalho em grupo</option>
              </select>
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Foco principal">
              <input
                name="focus"
                placeholder="Ex.: Lista 4 de calculo"
                className="w-full rounded-2xl border border-mission-border/18 bg-white px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
              />
            </Field>
            <Field label="Convites">
              <textarea
                name="invites"
                rows={4}
                placeholder={"Um nome por linha\nana.souza\ncarlos.bio"}
                className="w-full rounded-2xl border border-mission-border/18 bg-white px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
              />
            </Field>
          </div>

          <Field label="Descricao curta">
            <textarea
              name="description"
              rows={4}
              placeholder="Explique o combinado da sala e o que o grupo vai resolver junto."
              className="w-full rounded-2xl border border-mission-border/18 bg-white px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
            />
          </Field>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-text-auxiliary">
              Os convites ficam listados na sala e o grupo entra com o codigo compartilhado.
            </p>
            <button type="submit" className="btn-primary">
              <Plus className="mr-2 h-4 w-4" />
              Criar sala
            </button>
          </div>
        </form>

        <div className="space-y-5">
          <form action={joinStudyGroup} className="mission-card space-y-5">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-bg-secondary/80 p-2.5">
                <DoorOpen className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h2 className="text-xl text-text-primary">Entrar por codigo</h2>
                <p className="mt-1 text-sm text-text-auxiliary">
                  Recebeu um codigo? Entre sem precisar navegar em menus.
                </p>
              </div>
            </div>

            <input
              name="accessCode"
              placeholder="Ex.: 7AB3F2"
              className="w-full rounded-2xl border border-mission-border/18 bg-white px-4 py-3 text-sm uppercase tracking-[0.18em] text-text-primary outline-none focus:border-accent"
            />

            <button type="submit" className="btn-secondary w-full justify-center">
              <ArrowRight className="mr-2 h-4 w-4" />
              Entrar na sala
            </button>
          </form>

          <div className="mission-card">
            <div className="flex items-center gap-3">
              <UsersRound className="h-5 w-5 text-accent" />
              <div>
                <h2 className="text-xl text-text-primary">Como funciona</h2>
                <p className="mt-1 text-sm text-text-auxiliary">
                  O grupo nasce simples para nao competir com o foco.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-6 text-text-auxiliary">
              <p>1. Crie uma sala com um objetivo unico e uma descricao curta.</p>
              <p>2. Adicione os nomes de quem voce quer puxar para o grupo.</p>
              <p>3. Compartilhe o codigo e deixem a sessao girar em torno da mesma entrega.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow mb-2">Suas salas</p>
            <h2 className="text-2xl text-text-primary">Salas ativas</h2>
          </div>
          <p className="text-sm text-text-auxiliary">{rooms.length} sala(s) no seu radar</p>
        </div>

        {rooms.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {rooms.map((room) => (
              <article key={room.id} className="mission-card">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="chip">{getGroupModeLabel(room.mode)}</span>
                      <span className="chip chip-accent">Codigo {room.access_code}</span>
                    </div>
                    <h3 className="mt-3 text-xl font-semibold text-text-primary">{room.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-text-auxiliary">
                      {room.description || "Sala pronta para manter o grupo olhando para o mesmo objetivo."}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-mission-border/14 bg-white px-4 py-4">
                    <p className="text-sm font-medium text-text-primary">Foco atual</p>
                    <p className="mt-2 text-sm text-text-auxiliary">
                      {room.focus || "Definam um foco curto para a proxima sessao."}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-mission-border/14 bg-white px-4 py-4">
                    <p className="text-sm font-medium text-text-primary">Membros</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {room.members.length > 0 ? (
                        room.members.map((member) => (
                          <span key={`${room.id}-${member.user_id}`} className="chip">
                            {member.display_name}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-text-auxiliary">Ainda sem membros ativos.</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-mission-border/14 bg-bg-secondary/40 px-4 py-4">
                  <p className="text-sm font-medium text-text-primary">Convites preparados</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {room.invites.length > 0 ? (
                      room.invites.map((invite) => (
                        <span key={`${room.id}-${invite.invited_label}`} className="chip">
                          {invite.invited_label}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-text-auxiliary">
                        Nenhum convite registrado ainda. Compartilhe o codigo com o grupo.
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mission-card text-center">
            <p className="text-text-primary">Voce ainda nao participa de nenhuma sala.</p>
            <p className="mt-2 text-sm text-text-auxiliary">
              Crie a primeira para estudar com colegas ou organizar um trabalho sem ruido visual.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-text-primary">{label}</span>
      {children}
    </label>
  );
}
