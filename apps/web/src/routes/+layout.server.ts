import type { LayoutServerLoad } from './$types';
import { getPublicConfig } from '$lib/server/env';

export const load: LayoutServerLoad = async ({ locals }) => {
  const { docsUrl } = getPublicConfig();

  return {
    session: locals.session,
    user: locals.user,
    docsUrl
  };
};
