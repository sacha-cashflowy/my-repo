import { createHash, randomBytes } from 'node:crypto';
import { getSupabaseAdmin } from '$lib/server/supabase';
import type { ApiKeyRecord } from '$lib/types/enrichment';

function sha256(input: string) {
  return createHash('sha256').update(input).digest('hex');
}

export async function listApiKeys(organizationId: string): Promise<ApiKeyRecord[]> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('api_keys')
    .select('id, name, key_prefix, last_used_at, created_at, revoked_at')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function createApiKey(params: { organizationId: string; createdBy: string; name: string }) {
  const admin = getSupabaseAdmin();
  const token = `tf_live_${randomBytes(18).toString('base64url')}`;
  const key_prefix = token.slice(0, 14);
  const key_hash = sha256(token);

  const { data, error } = await admin
    .from('api_keys')
    .insert({
      organization_id: params.organizationId,
      created_by: params.createdBy,
      name: params.name,
      key_prefix,
      key_hash
    })
    .select('id, name, key_prefix, last_used_at, created_at, revoked_at')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  await admin.from('audit_events').insert({
    organization_id: params.organizationId,
    actor_user_id: params.createdBy,
    action: 'api_key.created',
    target_type: 'api_key',
    target_id: data.id,
    details: { key_prefix }
  });

  return {
    record: data,
    secret: token
  };
}

export async function revokeApiKey(params: { organizationId: string; keyId: string; actorUserId: string }) {
  const admin = getSupabaseAdmin();
  const { error } = await admin
    .from('api_keys')
    .update({ revoked_at: new Date().toISOString() })
    .eq('organization_id', params.organizationId)
    .eq('id', params.keyId)
    .is('revoked_at', null);

  if (error) {
    throw new Error(error.message);
  }

  await admin.from('audit_events').insert({
    organization_id: params.organizationId,
    actor_user_id: params.actorUserId,
    action: 'api_key.revoked',
    target_type: 'api_key',
    target_id: params.keyId
  });
}

export async function resolveWorkspaceApiKey(token: string) {
  const admin = getSupabaseAdmin();
  const key_hash = sha256(token);

  const { data, error } = await admin
    .from('api_keys')
    .select('id, organization_id, revoked_at')
    .eq('key_hash', key_hash)
    .is('revoked_at', null)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  await admin.from('api_keys').update({ last_used_at: new Date().toISOString() }).eq('id', data.id);

  return data;
}
