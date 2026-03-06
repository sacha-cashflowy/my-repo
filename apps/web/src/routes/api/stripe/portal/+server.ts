import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createPortalSession, defaultSiteOrigin } from '$lib/server/stripe';
import { getWorkspaceContext } from '$lib/server/workspace';

export const POST: RequestHandler = async ({ locals, url }) => {
  if (!locals.user) {
    throw redirect(303, '/login');
  }

  const workspace = await getWorkspaceContext(locals.user.id);

  if (!workspace?.subscription?.stripe_customer_id) {
    throw redirect(303, '/app/billing');
  }

  const portalUrl = await createPortalSession(workspace.subscription.stripe_customer_id, defaultSiteOrigin(url));
  throw redirect(303, portalUrl);
};
