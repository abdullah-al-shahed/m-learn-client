import { avatarText } from "@/lib/text";

export type AvatarOption = {
  id: string;
  label: string;
  bg: string;
  fg: string;
};

export const AVATARS: AvatarOption[] = [
  { id: "a1", label: avatarText.names[0], bg: "#FEF3C7", fg: "#92400E" },
  { id: "a2", label: avatarText.names[1], bg: "#FCE7F3", fg: "#9D174D" },
  { id: "a3", label: avatarText.names[2], bg: "#E5E7EB", fg: "#374151" },
  { id: "a4", label: avatarText.names[3], bg: "#DBEAFE", fg: "#1E40AF" },
  { id: "a5", label: avatarText.names[4], bg: "#FFEDD5", fg: "#C2410C" },
  { id: "a6", label: avatarText.names[5], bg: "#F3E8FF", fg: "#7E22CE" },
  { id: "a7", label: avatarText.names[6], bg: "#FEF9C3", fg: "#A16207" },
  { id: "a8", label: avatarText.names[7], bg: "#FDE68A", fg: "#78350F" },
  { id: "a9", label: avatarText.names[8], bg: "#DCFCE7", fg: "#166534" },
  { id: "a10", label: avatarText.names[9], bg: "#CFFAFE", fg: "#155E75" },
  { id: "a11", label: avatarText.names[10], bg: "#E0E7FF", fg: "#3730A3" },
  { id: "a12", label: avatarText.names[11], bg: "#E2E8F0", fg: "#0F172A" },
];

const AVATAR_MAP = new Map(AVATARS.map((avatar) => [avatar.id, avatar]));

export function getAvatar(id?: string | null): AvatarOption | null {
  if (!id) return null;
  return AVATAR_MAP.get(id) ?? null;
}

export function avatarInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "?";
  return trimmed[0].toUpperCase();
}
