/** Stable ids, kept in the saved data. The drawings are in shell/avatar. */
export const AVATAR_IDS = ['cat', 'dog', 'rabbit', 'bear', 'fox', 'panda', 'frog', 'owl'] as const;
export type AvatarId = (typeof AVATAR_IDS)[number];
