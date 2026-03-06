import type { BetterAuthSession, BetterAuthUser } from '$lib/types/auth';

declare global {
  namespace App {
    interface Locals {
      session: BetterAuthSession | null;
      user: BetterAuthUser | null;
    }
    interface PageData {
      session: BetterAuthSession | null;
      user: BetterAuthUser | null;
      docsUrl?: string;
    }
  }
}

export {};
