import type { PageServerLoad } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { listRecentRuns } from '$lib/server/workspace';
import type { Database } from '$lib/types/database';

export const load: PageServerLoad = async ({ parent }) => {
  const parentData = await parent();
  const admin = getSupabaseAdmin();
  const [runs, itemsResponse] = await Promise.all([
    listRecentRuns(parentData.workspace.id),
    admin
      .from('enrichment_items')
      .select('id, run_id, merchant_name, category, subcategory, confidence, status, created_at')
      .eq('organization_id', parentData.workspace.id)
      .order('created_at', { ascending: false })
      .limit(25)
  ]);

  return {
    runs,
    recentItems: (itemsResponse.data ?? []) as Array<
      Pick<
        Database['public']['Tables']['enrichment_items']['Row'],
        'id' | 'run_id' | 'merchant_name' | 'category' | 'subcategory' | 'confidence' | 'status' | 'created_at'
      >
    >
  };
};
