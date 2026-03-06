import type { BillingPlan } from '$lib/types/enrichment';

export type PlanDefinition = {
  id: BillingPlan;
  name: string;
  priceLabel: string;
  includedTransactions: number;
  overageLabel: string;
  seats: string;
  highlight?: boolean;
  blurb: string;
};

export const PLAN_DEFINITIONS: PlanDefinition[] = [
  {
    id: 'sandbox',
    name: 'Sandbox',
    priceLabel: 'Free',
    includedTransactions: 1_000,
    overageLabel: 'No overage, hard lifetime cap',
    seats: '1 member',
    blurb: 'Start with API keys, CSV tests, and a fixed 1,000-row sandbox.'
  },
  {
    id: 'growth',
    name: 'Growth',
    priceLabel: '$99 / month',
    includedTransactions: 10_000,
    overageLabel: '$0.01 per extra transaction',
    seats: 'Up to 5 members',
    blurb: 'For product teams running enrichment in production and debugging results in-app.',
    highlight: true
  },
  {
    id: 'scale',
    name: 'Scale',
    priceLabel: '$499 / month',
    includedTransactions: 100_000,
    overageLabel: '$0.005 per extra transaction',
    seats: 'Up to 25 members',
    blurb: 'For high-volume transaction streams and multiple internal consumers.'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    priceLabel: 'Contact sales',
    includedTransactions: 0,
    overageLabel: 'Custom contract',
    seats: 'Custom members',
    blurb: 'Dedicated support, custom quotas, and bespoke enrichment pipelines.'
  }
];

export const PLAN_LOOKUP = Object.fromEntries(PLAN_DEFINITIONS.map((plan) => [plan.id, plan]));
