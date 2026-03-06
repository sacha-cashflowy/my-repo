import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getWorkspaceContext, renameOrganization } from '$lib/server/workspace';

export const load: PageServerLoad = async () => {
  return {};
};

export const actions: Actions = {
  rename: async ({ request, locals }) => {
    const form = await request.formData();
    const name = String(form.get('name') ?? '').trim();

    if (!locals.user) {
      return fail(401, { error: 'Authentication required.' });
    }

    const workspace = await getWorkspaceContext(locals.user.id);

    if (!workspace) {
      return fail(401, { error: 'Workspace unavailable.' });
    }

    if (!name) {
      return fail(400, { error: 'Workspace name is required.' });
    }

    await renameOrganization({
      organizationId: workspace.organization.id,
      name,
      actorUserId: locals.user.id
    });

    return { renamed: true };
  }
};
