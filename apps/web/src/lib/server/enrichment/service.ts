import { z } from 'zod';
import { PLAN_LOOKUP } from '$lib/config/pricing';
import { getServerConfig } from '$lib/server/env';
import { getSupabaseAdmin } from '$lib/server/supabase';
import type { Database } from '$lib/types/database';
import type { BillingPlan, EnrichmentInput, EnrichmentResult } from '$lib/types/enrichment';
import { classifyWithAi } from '$lib/server/enrichment/ai';
import { deriveMerchantName, matchRule, normalizeDescription } from '$lib/server/enrichment/rules';

const enrichmentInputSchema = z
  .object({
    description: z.string().trim().min(1),
    amount: z.number().finite().optional(),
    direction: z.enum(['debit', 'credit']).optional(),
    currency: z.string().trim().min(3).max(3).optional(),
    date: z.string().trim().optional(),
    merchant_hint: z.string().trim().optional(),
    country: z.string().trim().optional()
  })
  .refine((value) => value.amount !== undefined || value.direction !== undefined, {
    message: 'Each item requires amount or direction.'
  });

const enrichmentRequestSchema = z.object({
  items: z.array(enrichmentInputSchema).min(1).max(1_000)
});

type RunSource = 'api' | 'csv' | 'demo';

type WorkspaceSubscription = Database['public']['Tables']['subscriptions']['Row'];

export function validateEnrichmentPayload(payload: unknown, maxItems = 1_000) {
  return enrichmentRequestSchema
    .extend({
      items: enrichmentRequestSchema.shape.items.max(maxItems)
    })
    .parse(payload);
}

function buildLogoUrl(domain: string | null) {
  if (!domain) {
    return null;
  }

  const { logoDevToken } = getServerConfig();
  const tokenPart = logoDevToken ? `?token=${logoDevToken}` : '';
  return `https://img.logo.dev/${domain}${tokenPart}`;
}

function planHardCap(plan: BillingPlan, subscription: WorkspaceSubscription | null) {
  if (plan === 'sandbox') {
    return subscription?.sandbox_quota ?? PLAN_LOOKUP.sandbox.includedTransactions;
  }

  return null;
}

export function getBillingWindow(subscription: WorkspaceSubscription | null) {
  if (!subscription || subscription.plan === 'sandbox') {
    return null;
  }

  return {
    start: subscription.current_period_start ? new Date(subscription.current_period_start) : startOfMonth(new Date()),
    end: subscription.current_period_end ? new Date(subscription.current_period_end) : endOfMonth(new Date())
  };
}

function startOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function endOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));
}

async function currentUsageQuantity(organizationId: string, subscription: WorkspaceSubscription | null) {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('usage_events')
    .select('quantity, created_at')
    .eq('organization_id', organizationId)
    .eq('event_type', 'enrichment');

  if (error) {
    throw new Error(error.message);
  }

  const window = getBillingWindow(subscription);

  return (data ?? []).reduce((total, event) => {
    if (!window) {
      return total + event.quantity;
    }

    const createdAt = new Date(event.created_at);
    if (createdAt >= window.start && createdAt < window.end) {
      return total + event.quantity;
    }

    return total;
  }, 0);
}

async function resolveCache(organizationId: string | null, normalizedKey: string) {
  const admin = getSupabaseAdmin();

  if (organizationId) {
    const { data: overrideData } = await admin
      .from('merchant_overrides')
      .select('merchant_name, merchant_domain, logo_url, category, subcategory')
      .eq('organization_id', organizationId)
      .eq('normalized_key', normalizedKey)
      .maybeSingle();
    const override = overrideData as Pick<
      Database['public']['Tables']['merchant_overrides']['Row'],
      'merchant_name' | 'merchant_domain' | 'logo_url' | 'category' | 'subcategory'
    > | null;

    if (override) {
      return {
        merchantName: override.merchant_name,
        domain: override.merchant_domain,
        logoUrl: override.logo_url,
        category: override.category,
        subcategory: override.subcategory,
        confidence: 1,
        source: 'cache' as const
      };
    }
  }

  const { data: cacheData } = await admin
    .from('merchant_cache')
    .select('merchant_name, merchant_domain, logo_url, category, subcategory, confidence')
    .eq('normalized_key', normalizedKey)
    .maybeSingle();
  const cache = cacheData as Pick<
    Database['public']['Tables']['merchant_cache']['Row'],
    'merchant_name' | 'merchant_domain' | 'logo_url' | 'category' | 'subcategory' | 'confidence'
  > | null;

  if (!cache) {
    return null;
  }

  return {
    merchantName: cache.merchant_name,
    domain: cache.merchant_domain,
    logoUrl: cache.logo_url,
    category: cache.category,
    subcategory: cache.subcategory,
    confidence: Number(cache.confidence),
    source: 'cache' as const
  };
}

async function cacheMerchant(normalizedKey: string, result: EnrichmentResult, merchantDomain: string | null) {
  if (!result.merchant_name || result.source === 'cache' || result.error) {
    return;
  }

  const admin = getSupabaseAdmin();
  await admin.from('merchant_cache').upsert(
    {
      normalized_key: normalizedKey,
      merchant_name: result.merchant_name,
      merchant_domain: merchantDomain,
      logo_url: result.logo_url,
      category: result.category,
      subcategory: result.subcategory,
      confidence: result.confidence,
      source: result.source
    },
    { onConflict: 'normalized_key' }
  );
}

async function enrichSingle(input: EnrichmentInput, organizationId: string | null): Promise<{ result: EnrichmentResult; normalizedKey: string; merchantDomain: string | null }> {
  const normalizedKey = normalizeDescription(input.description, input.merchant_hint);
  const cached = await resolveCache(organizationId, normalizedKey);

  if (cached) {
    return {
      normalizedKey,
      merchantDomain: cached.domain,
      result: {
        input,
        merchant_name: cached.merchantName,
        logo_url: cached.logoUrl ?? buildLogoUrl(cached.domain),
        category: cached.category,
        subcategory: cached.subcategory,
        confidence: cached.confidence,
        source: cached.source,
        status: cached.confidence >= 0.72 ? 'ok' : 'needs_review',
        error: null
      }
    };
  }

  const rule = matchRule(input);
  const merchantName = rule?.merchantName ?? deriveMerchantName(input);
  let merchantDomain = rule?.domain ?? null;
  let category = rule?.category ?? 'uncategorized';
  let subcategory = rule?.subcategory ?? 'uncategorized';
  let confidence = rule?.confidence ?? 0.35;
  let source: EnrichmentResult['source'] = rule?.source ?? 'ai';

  if (!rule) {
    const ai = await classifyWithAi(input, merchantName);
    if (ai) {
      merchantDomain = ai.merchant_domain;
      category = ai.category;
      subcategory = ai.subcategory;
      confidence = ai.confidence;
    } else {
      source = 'rule';
    }
  }

  const result: EnrichmentResult = {
    input,
    merchant_name: merchantName,
    logo_url: buildLogoUrl(merchantDomain),
    category,
    subcategory,
    confidence,
    source,
    status: confidence >= 0.72 ? 'ok' : 'needs_review',
    error: null
  };

  await cacheMerchant(normalizedKey, result, merchantDomain);
  return { result, normalizedKey, merchantDomain };
}

export async function previewEnrichment(items: EnrichmentInput[]) {
  const results = await Promise.all(items.map(async (item) => (await enrichSingle(item, null)).result));
  return { results };
}

export async function runWorkspaceEnrichment(params: {
  organizationId: string;
  createdBy: string | null;
  apiKeyId?: string | null;
  items: EnrichmentInput[];
  source: RunSource;
  requestIp?: string | null;
}) {
  const admin = getSupabaseAdmin();
  const { data: subscriptionData, error: subscriptionError } = await admin
    .from('subscriptions')
    .select('*')
    .eq('organization_id', params.organizationId)
    .maybeSingle();
  const subscription = subscriptionData as WorkspaceSubscription | null;

  if (subscriptionError) {
    throw new Error(subscriptionError.message);
  }

  const plan = subscription?.plan ?? 'sandbox';
  const used = await currentUsageQuantity(params.organizationId, subscription);
  const hardCap = planHardCap(plan, subscription);

  if (hardCap !== null && used + params.items.length > hardCap) {
    throw new Error(`Sandbox quota exceeded. ${hardCap - used} transactions remaining.`);
  }

  const { data: runData, error: runError } = await admin
    .from('enrichment_runs')
    .insert({
      organization_id: params.organizationId,
      created_by: params.createdBy,
      source: params.source === 'demo' ? 'csv' : params.source,
      input_count: params.items.length,
      request_ip: params.requestIp ?? null,
      status: 'processing'
    })
    .select('*')
    .single();
  const run = runData as Database['public']['Tables']['enrichment_runs']['Row'] | null;

  if (runError || !run) {
    throw new Error(runError?.message ?? 'Failed to create enrichment run.');
  }

  const results: EnrichmentResult[] = [];
  const itemRows: Array<Database['public']['Tables']['enrichment_items']['Insert']> = [];

  for (const item of params.items) {
    try {
      const enriched = await enrichSingle(item, params.organizationId);
      results.push(enriched.result);
      itemRows.push({
        organization_id: params.organizationId,
        run_id: run.id,
        input: enriched.result.input as unknown as Database['public']['Tables']['enrichment_items']['Insert']['input'],
        normalized_key: enriched.normalizedKey,
        merchant_name: enriched.result.merchant_name,
        merchant_domain: enriched.merchantDomain,
        logo_url: enriched.result.logo_url,
        category: enriched.result.category,
        subcategory: enriched.result.subcategory,
        confidence: enriched.result.confidence,
        source: enriched.result.source,
        status: enriched.result.status,
        error: enriched.result.error
      });
    } catch (error) {
      results.push({
        input: item,
        merchant_name: null,
        logo_url: null,
        category: 'uncategorized',
        subcategory: 'uncategorized',
        confidence: 0,
        source: 'rule',
        status: 'needs_review',
        error: error instanceof Error ? error.message : 'Unknown enrichment error'
      });
    }
  }

  if (itemRows.length > 0) {
    await admin.from('enrichment_items').insert(itemRows);
  }

  const successCount = results.filter((result) => !result.error).length;
  const failureCount = results.length - successCount;

  if (successCount > 0) {
    await admin.from('usage_events').insert({
      organization_id: params.organizationId,
      run_id: run.id,
      api_key_id: params.apiKeyId ?? null,
      source: params.source,
      quantity: successCount,
      event_type: 'enrichment',
      metadata: { plan, hard_cap: hardCap }
    });
  }

  await admin
    .from('enrichment_runs')
    .update({
      success_count: successCount,
      failure_count: failureCount,
      status: failureCount === 0 ? 'completed' : successCount > 0 ? 'completed_with_errors' : 'failed'
    })
    .eq('id', run.id);

  return {
    runId: run.id,
    results,
    successCount,
    failureCount,
    plan
  };
}
