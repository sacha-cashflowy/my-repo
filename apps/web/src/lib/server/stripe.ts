import Stripe from 'stripe';
import { getPublicConfig, getServerConfig } from '$lib/server/env';

let stripeClient: Stripe | null = null;

export function getStripe() {
  const { stripeSecretKey } = getServerConfig();

  if (!stripeSecretKey) {
    throw new Error('Missing STRIPE_SECRET_KEY.');
  }

  if (!stripeClient) {
    stripeClient = new Stripe(stripeSecretKey);
  }

  return stripeClient;
}

export function priceIdForPlan(plan: 'growth' | 'scale') {
  const config = getServerConfig();
  return plan === 'growth' ? config.stripePriceGrowth : config.stripePriceScale;
}

export async function createCheckoutSession(params: {
  organizationId: string;
  email: string | null;
  plan: 'growth' | 'scale';
  stripeCustomerId?: string | null;
  origin: string;
}) {
  const stripe = getStripe();
  const price = priceIdForPlan(params.plan);

  if (!price) {
    throw new Error(`Missing Stripe price for ${params.plan}.`);
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    success_url: `${params.origin}/app/billing?checkout=success`,
    cancel_url: `${params.origin}/app/billing?checkout=cancel`,
    allow_promotion_codes: true,
    line_items: [{ price, quantity: 1 }],
    customer: params.stripeCustomerId ?? undefined,
    customer_email: params.stripeCustomerId ? undefined : params.email ?? undefined,
    client_reference_id: params.organizationId,
    metadata: {
      organization_id: params.organizationId,
      plan: params.plan
    },
    subscription_data: {
      metadata: {
        organization_id: params.organizationId,
        plan: params.plan
      }
    }
  });

  if (!session.url) {
    throw new Error('Stripe did not return a checkout URL.');
  }

  return session.url;
}

export async function createPortalSession(stripeCustomerId: string, origin: string) {
  const stripe = getStripe();
  const session = await stripe.billingPortal.sessions.create({
    customer: stripeCustomerId,
    return_url: `${origin}/app/billing`
  });

  return session.url;
}

export function webhookSecret() {
  const { stripeWebhookSecret } = getServerConfig();

  if (!stripeWebhookSecret) {
    throw new Error('Missing STRIPE_WEBHOOK_SECRET.');
  }

  return stripeWebhookSecret;
}

export function inferPlanFromPriceId(priceId: string | null | undefined) {
  if (!priceId) {
    return 'sandbox';
  }

  if (priceId === priceIdForPlan('growth')) {
    return 'growth';
  }

  if (priceId === priceIdForPlan('scale')) {
    return 'scale';
  }

  return 'enterprise';
}

export function defaultSiteOrigin(url: URL) {
  return getPublicConfig().siteUrl || url.origin;
}
