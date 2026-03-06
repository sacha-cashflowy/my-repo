import { building } from '$app/environment';
import type { Handle } from '@sveltejs/kit';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { auth } from '$lib/auth';

export const handle: Handle = async ({ event, resolve }) => {
  const session = await auth.api.getSession({ headers: event.request.headers });

  event.locals.session = session?.session
    ? {
        id: session.session.id,
        userId: session.session.userId,
        activeOrganizationId: (session.session as { activeOrganizationId?: string | null }).activeOrganizationId,
        expiresAt: session.session.expiresAt
      }
    : null;
  event.locals.user = session?.user
    ? {
        id: session.user.id,
        email: session.user.email ?? null,
        name: session.user.name ?? null,
        image: session.user.image ?? null,
        emailVerified: session.user.emailVerified ?? false
      }
    : null;

  return svelteKitHandler({ event, resolve, auth, building });
};
