import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database';
import { assertServiceRoleConfig } from '$lib/server/env';

let adminClient: SupabaseClient<Database> | null = null;

export function getSupabaseAdmin() {
  if (!adminClient) {
    const config = assertServiceRoleConfig();
    adminClient = createClient<Database>(config.supabaseUrl, config.supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }

  return adminClient;
}
