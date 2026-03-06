export type BetterAuthUser = {
  id: string;
  email: string | null;
  name: string | null;
  image?: string | null;
  emailVerified?: boolean;
};

export type BetterAuthSession = {
  id: string;
  userId: string;
  activeOrganizationId?: string | null;
  expiresAt?: string | Date;
};
