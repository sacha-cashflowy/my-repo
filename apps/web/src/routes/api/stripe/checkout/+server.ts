import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createCheckoutSession, defaultSiteOrigin } from '$lib/server/stripe';
import { getWorkspaceContext } from '$lib/server/workspace';

export const POST: RequestHandler = async ({ request, locals, url }) => {
  if (!locals.user) {
    throw redirect(303, '/login');
  }

  const form = await request.formData();
  const plan = String(form.get('plan') ?? '');

  if (plan !== 'growth' && plan !== 'scale') {
    throw redirect(303, '/app/billing');
  }

  const workspace = await getWorkspaceContext(locals.user.id);

  if (!workspace) {
    throw redirect(303, '/login');
  }

  const checkoutUrl = await createCheckoutSession({
    organizationId: workspace.organization.id,
    email: locals.user.email,
    plan,
    stripeCustomerId: workspace.subscription?.stripe_customer_id ?? null,
    origin: defaultSiteOrigin(url)
  });

  throw redirect(303, checkoutUrl);
};
