import type { PageServerLoad } from './$types';
import { listApiKeys } from '$lib/server/api-keys';
import { listRecentRuns } from '$lib/server/workspace';

export const load: PageServerLoad = async ({ parent }) => {
  const parentData = await parent();
  const [apiKeys, recentRuns] = await Promise.all([
    listApiKeys(parentData.workspace.id),
    listRecentRuns(parentData.workspace.id)
  ]);

  return {
    apiKeyCount: apiKeys.filter((key) => !key.revoked_at).length,
    recentRuns: recentRuns.slice(0, 5)
  };
};
