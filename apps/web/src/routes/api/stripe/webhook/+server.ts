import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getStripe, inferPlanFromPriceId, webhookSecret } from '$lib/server/stripe';
import { syncSubscription } from '$lib/server/workspace';

async function syncStripeSubscription(subscription: any) {
  const organizationId = subscription.metadata?.organization_id;

  if (!organizationId) {
    return;
  }

  const priceId = subscription.items?.data?.[0]?.price?.id ?? null;
  const plan = inferPlanFromPriceId(priceId);

  await syncSubscription({
    organizationId,
    plan,
    status: subscription.status,
    stripeCustomerId: subscription.customer,
    stripeSubscriptionId: subscription.id,
    stripePriceId: priceId,
    currentPeriodStart: subscription.current_period_start ? new Date(subscription.current_period_start * 1000).toISOString() : null,
    currentPeriodEnd: subscription.current_period_end ? new Date(subscription.current_period_end * 1000).toISOString() : null
  });
}

export const POST: RequestHandler = async ({ request }) => {
  const stripe = getStripe();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return json({ error: 'Missing Stripe signature.' }, { status: 400 });
  }

  const payload = await request.text();
  let event;

  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret());
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid webhook signature.';
    return json({ error: message }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any;

    if (typeof session.subscription === 'string') {
      const subscription = await stripe.subscriptions.retrieve(session.subscription);
      await syncStripeSubscription(subscription);
    }
  }

  if (
    event.type === 'customer.subscription.created' ||
    event.type === 'customer.subscription.updated' ||
    event.type === 'customer.subscription.deleted'
  ) {
    await syncStripeSubscription(event.data.object);
  }

  return json({ received: true });
};
