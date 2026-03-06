import { randomUUID } from 'node:crypto';
import { PLAN_LOOKUP } from '$lib/config/pricing';
import { getSupabaseAdmin } from '$lib/server/supabase';
import type { Database } from '$lib/types/database';
import type { BetterAuthUser } from '$lib/types/auth';
import type { BillingPlan, UsageSummary } from '$lib/types/enrichment';
import { getBillingWindow } from '$lib/server/enrichment/service';

type WorkspaceContext = {
  organization: Database['public']['Tables']['organizations']['Row'];
  membership: Database['public']['Tables']['organization_members']['Row'];
  subscription: Database['public']['Tables']['subscriptions']['Row'] | null;
  usage: UsageSummary;
};

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function workspaceNameForUser(user: BetterAuthUser) {
  const sourceName = user.name ?? user.email?.split('@')[0] ?? 'Workspace';

  return `${sourceName} Workspace`;
}

async function createWorkspaceForUser(user: BetterAuthUser) {
  const admin = getSupabaseAdmin();
  const name = workspaceNameForUser(user);
  const slug = `${slugify(name)}-${randomUUID().slice(0, 6)}`;

  const { data: organizationData, error: orgError } = await admin
    .from('organizations')
    .insert({
      name,
      slug,
      created_by: user.id,
      sandbox_quota: PLAN_LOOKUP.sandbox.includedTransactions
    })
    .select('*')
    .single();
  const organization = organizationData as Database['public']['Tables']['organizations']['Row'] | null;

  if (orgError || !organization) {
    throw new Error(orgError?.message ?? 'Failed to create workspace.');
  }

  await admin.from('organization_members').insert({
    organization_id: organization.id,
    user_id: user.id,
    role: 'owner',
    status: 'active'
  });

  await admin.from('subscriptions').insert({
    organization_id: organization.id,
    plan: 'sandbox',
    status: 'sandbox',
    included_transactions: PLAN_LOOKUP.sandbox.includedTransactions,
    member_limit: 1,
    sandbox_quota: PLAN_LOOKUP.sandbox.includedTransactions
  });

  await admin.from('audit_events').insert({
    organization_id: organization.id,
    actor_user_id: user.id,
    action: 'organization.created',
    target_type: 'organization',
    target_id: organization.id
  });

  return organization;
}

export async function bootstrapWorkspaceForUser(user: BetterAuthUser) {
  const admin = getSupabaseAdmin();
  const email = user.email?.toLowerCase() ?? null;

  await admin.from('profiles').upsert(
    {
      id: user.id,
      email,
      full_name: user.name ?? null,
      avatar_url: user.image ?? null
    },
    { onConflict: 'id' }
  );

  if (email) {
    await admin
      .from('organization_members')
      .update({ user_id: user.id, status: 'active' })
      .eq('invited_email', email)
      .eq('status', 'invited');
  }

  const { data: membershipsData, error } = await admin
    .from('organization_members')
    .select('id, organization_id, role, status')
    .eq('user_id', user.id)
    .eq('status', 'active');
  const memberships = membershipsData as Pick<
    Database['public']['Tables']['organization_members']['Row'],
    'id' | 'organization_id' | 'role' | 'status'
  >[] | null;

  if (error) {
    throw new Error(error.message);
  }

  let defaultOrganizationId = memberships?.[0]?.organization_id ?? null;

  if (!defaultOrganizationId) {
    const organization = await createWorkspaceForUser(user);
    defaultOrganizationId = organization.id;
  }

  await admin.from('profiles').update({ default_organization_id: defaultOrganizationId }).eq('id', user.id);

  return defaultOrganizationId;
}

async function listUsageEvents(organizationId: string) {
  const admin = getSupabaseAdmin();
  const { data: usageData, error } = await admin
    .from('usage_events')
    .select('quantity, created_at')
    .eq('organization_id', organizationId)
    .eq('event_type', 'enrichment')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (usageData ?? []) as Pick<Database['public']['Tables']['usage_events']['Row'], 'quantity' | 'created_at'>[];
}

export async function getUsageSummary(
  organizationId: string,
  subscription: Database['public']['Tables']['subscriptions']['Row'] | null
): Promise<UsageSummary> {
  const plan = subscription?.plan ?? 'sandbox';
  const events = await listUsageEvents(organizationId);
  const window = getBillingWindow(subscription);

  const used = events.reduce((sum, event) => {
    if (!window) {
      return sum + event.quantity;
    }

    const createdAt = new Date(event.created_at);
    return createdAt >= window.start && createdAt < window.end ? sum + event.quantity : sum;
  }, 0);

  const included =
    plan === 'enterprise'
      ? subscription?.included_transactions ?? 0
      : subscription?.included_transactions ?? PLAN_LOOKUP[plan].includedTransactions;

  return {
    used,
    included,
    overage: Math.max(0, used - included),
    period_label: plan === 'sandbox' ? 'Lifetime sandbox quota' : 'Current billing period'
  };
}

export async function getWorkspaceContext(userId: string): Promise<WorkspaceContext | null> {
  const admin = getSupabaseAdmin();
  const { data: profileData, error: profileError } = await admin
    .from('profiles')
    .select('default_organization_id')
    .eq('id', userId)
    .maybeSingle();
  const profile = profileData as Pick<Database['public']['Tables']['profiles']['Row'], 'default_organization_id'> | null;

  if (profileError) {
    throw new Error(profileError.message);
  }

  let organizationId = profile?.default_organization_id ?? null;

  if (!organizationId) {
    const { data: membershipData } = await admin
      .from('organization_members')
      .select('organization_id')
      .eq('user_id', userId)
      .eq('status', 'active')
      .limit(1)
      .maybeSingle();
    const membership = membershipData as Pick<Database['public']['Tables']['organization_members']['Row'], 'organization_id'> | null;

    organizationId = membership?.organization_id ?? null;
  }

  if (!organizationId) {
    return null;
  }

  const { data: organizationData } = await admin.from('organizations').select('*').eq('id', organizationId).maybeSingle();
  const { data: membershipData } = await admin
    .from('organization_members')
    .select('*')
    .eq('organization_id', organizationId)
    .eq('user_id', userId)
    .eq('status', 'active')
    .maybeSingle();
  const { data: subscriptionData } = await admin
    .from('subscriptions')
    .select('*')
    .eq('organization_id', organizationId)
    .maybeSingle();
  const organization = organizationData as Database['public']['Tables']['organizations']['Row'] | null;
  const membership = membershipData as Database['public']['Tables']['organization_members']['Row'] | null;
  const subscription = subscriptionData as Database['public']['Tables']['subscriptions']['Row'] | null;

  if (!organization || !membership) {
    return null;
  }

  const usage = await getUsageSummary(organizationId, subscription ?? null);

  return {
    organization,
    membership,
    subscription: subscription ?? null,
    usage
  };
}

export async function listRecentRuns(organizationId: string) {
  const admin = getSupabaseAdmin();
  const { data: runsData, error } = await admin
    .from('enrichment_runs')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    throw new Error(error.message);
  }

  return (runsData ?? []) as Database['public']['Tables']['enrichment_runs']['Row'][];
}

export async function listMembers(organizationId: string) {
  const admin = getSupabaseAdmin();
  const { data: membersData, error } = await admin
    .from('organization_members')
    .select('id, organization_id, user_id, invited_email, role, status, created_at')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (membersData ?? []) as Array<
    Pick<
      Database['public']['Tables']['organization_members']['Row'],
      'id' | 'organization_id' | 'user_id' | 'invited_email' | 'role' | 'status' | 'created_at'
    >
  >;
}

function memberLimitForPlan(subscription: Database['public']['Tables']['subscriptions']['Row'] | null) {
  const plan = (subscription?.plan ?? 'sandbox') as BillingPlan;
  if (plan === 'enterprise') {
    return subscription?.member_limit ?? 99;
  }
  return subscription?.member_limit ?? (plan === 'sandbox' ? 1 : plan === 'growth' ? 5 : 25);
}

export async function inviteMember(params: { organizationId: string; email: string; role: 'admin' | 'member'; actorUserId: string }) {
  const admin = getSupabaseAdmin();
  const normalizedEmail = params.email.toLowerCase();

  const { data: subscriptionData } = await admin
    .from('subscriptions')
    .select('*')
    .eq('organization_id', params.organizationId)
    .maybeSingle();
  const subscription = subscriptionData as Database['public']['Tables']['subscriptions']['Row'] | null;
  const members = await listMembers(params.organizationId);

  if (members.length >= memberLimitForPlan(subscription ?? null)) {
    throw new Error('Member limit reached for the current plan.');
  }

  const { error } = await admin.from('organization_members').insert({
    organization_id: params.organizationId,
    invited_email: normalizedEmail,
    role: params.role,
    status: 'invited'
  });

  if (error) {
    throw new Error(error.message);
  }

  await admin.from('audit_events').insert({
    organization_id: params.organizationId,
    actor_user_id: params.actorUserId,
    action: 'member.invited',
    target_type: 'organization_member',
    details: { email: normalizedEmail, role: params.role }
  });
}

export async function renameOrganization(params: { organizationId: string; name: string; actorUserId: string }) {
  const admin = getSupabaseAdmin();
  const slug = `${slugify(params.name)}-${randomUUID().slice(0, 4)}`;
  const { error } = await admin
    .from('organizations')
    .update({ name: params.name, slug })
    .eq('id', params.organizationId);

  if (error) {
    throw new Error(error.message);
  }

  await admin.from('audit_events').insert({
    organization_id: params.organizationId,
    actor_user_id: params.actorUserId,
    action: 'organization.renamed',
    target_type: 'organization',
    target_id: params.organizationId,
    details: { name: params.name }
  });
}

export async function syncSubscription(params: {
  organizationId: string;
  plan: BillingPlan;
  status: string;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  stripePriceId?: string | null;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
}) {
  const admin = getSupabaseAdmin();
  const planDefinition = PLAN_LOOKUP[params.plan];
  const memberLimit = params.plan === 'sandbox' ? 1 : params.plan === 'growth' ? 5 : params.plan === 'scale' ? 25 : 99;

  const { error } = await admin.from('subscriptions').upsert(
    {
      organization_id: params.organizationId,
      plan: params.plan,
      status: params.status,
      stripe_customer_id: params.stripeCustomerId ?? null,
      stripe_subscription_id: params.stripeSubscriptionId ?? null,
      stripe_price_id: params.stripePriceId ?? null,
      included_transactions: planDefinition.includedTransactions,
      member_limit: memberLimit,
      sandbox_quota: PLAN_LOOKUP.sandbox.includedTransactions,
      current_period_start: params.currentPeriodStart ?? null,
      current_period_end: params.currentPeriodEnd ?? null
    },
    { onConflict: 'organization_id' }
  );

  if (error) {
    throw new Error(error.message);
  }
}
