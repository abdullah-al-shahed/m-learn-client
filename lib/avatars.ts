export type AvatarOption = {
  id: string;
  label: string;
  bg: string;
  fg: string;
};

export const AVATARS: AvatarOption[] = [
  { id: "a1", label: "Lion", bg: "#FEF3C7", fg: "#92400E" },
  { id: "a2", label: "Cat", bg: "#FCE7F3", fg: "#9D174D" },
  { id: "a3", label: "Panda", bg: "#E5E7EB", fg: "#374151" },
  { id: "a4", label: "Owl", bg: "#DBEAFE", fg: "#1E40AF" },
  { id: "a5", label: "Fox", bg: "#FFEDD5", fg: "#C2410C" },
  { id: "a6", label: "Rabbit", bg: "#F3E8FF", fg: "#7E22CE" },
  { id: "a7", label: "Tiger", bg: "#FEF9C3", fg: "#A16207" },
  { id: "a8", label: "Bear", bg: "#FDE68A", fg: "#78350F" },
  { id: "a9", label: "Frog", bg: "#DCFCE7", fg: "#166534" },
  { id: "a10", label: "Dolphin", bg: "#CFFAFE", fg: "#155E75" },
  { id: "a11", label: "Koala", bg: "#E0E7FF", fg: "#3730A3" },
  { id: "a12", label: "Penguin", bg: "#E2E8F0", fg: "#0F172A" },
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
