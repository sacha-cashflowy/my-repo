import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { bootstrapWorkspaceForUser, getWorkspaceContext } from '$lib/server/workspace';

export const load: LayoutServerLoad = async ({ locals, url }) => {
  if (!locals.user) {
    throw redirect(303, `/login?next=${encodeURIComponent(url.pathname)}`);
  }

  await bootstrapWorkspaceForUser(locals.user);
  const workspace = await getWorkspaceContext(locals.user.id);

  if (!workspace) {
    throw redirect(303, '/login');
  }

  return {
    workspace: workspace.organization,
    membership: workspace.membership,
    subscription: workspace.subscription,
    usage: workspace.usage
  };
};
