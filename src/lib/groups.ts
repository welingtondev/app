export interface StudyGroup {
  id: string;
  owner_id: string;
  name: string;
  focus: string | null;
  collective_mission?: string | null;
  description: string | null;
  mode: "study" | "work";
  access_code: string;
  created_at: string;
  updated_at: string;
}

export interface StudyGroupMember {
  group_id: string;
  user_id: string;
  display_name: string;
  role: "owner" | "member";
  joined_at: string;
  last_seen_at?: string | null;
}

export interface StudyGroupInvite {
  group_id: string;
  invited_label: string;
  invited_by: string;
  status: "pending" | "accepted";
  created_at: string;
}

export function parseInviteLabels(rawValue: string) {
  return [...new Set(rawValue
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean))]
    .slice(0, 8);
}

export function buildGroupPreview(params: {
  group: StudyGroup;
  members: StudyGroupMember[];
  invites: StudyGroupInvite[];
}) {
  const { group, members, invites } = params;

  return {
    ...group,
    members: members.filter((member) => member.group_id === group.id),
    invites: invites.filter((invite) => invite.group_id === group.id),
  };
}

export function isGroupMemberOnline(member: StudyGroupMember) {
  if (!member.last_seen_at) {
    return false;
  }

  return Date.now() - new Date(member.last_seen_at).getTime() <= 5 * 60 * 1000;
}

export function getGroupModeLabel(mode: StudyGroup["mode"]) {
  return mode === "work" ? "trabalho em grupo" : "estudo em grupo";
}
