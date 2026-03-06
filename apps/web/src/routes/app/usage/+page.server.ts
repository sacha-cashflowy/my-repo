import type { PageServerLoad } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';
import type { Database } from '$lib/types/database';

export const load: PageServerLoad = async ({ parent }) => {
  const parentData = await parent();
  const admin = getSupabaseAdmin();
  const { data } = await admin
    .from('usage_events')
    .select('quantity, created_at, source')
    .eq('organization_id', parentData.workspace.id)
    .order('created_at', { ascending: false })
    .limit(60);
  const usageEvents = (data ?? []) as Array<
    Pick<Database['public']['Tables']['usage_events']['Row'], 'quantity' | 'created_at' | 'source'>
  >;

  const usageByDay = new Map<string, number>();

  for (const event of usageEvents) {
    const key = new Date(event.created_at).toISOString().slice(0, 10);
    usageByDay.set(key, (usageByDay.get(key) ?? 0) + event.quantity);
  }

  return {
    usageEvents,
    dailySeries: Array.from(usageByDay.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, quantity]) => ({ date, quantity }))
  };
};
