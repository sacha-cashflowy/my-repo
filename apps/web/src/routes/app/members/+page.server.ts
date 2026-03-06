import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getWorkspaceContext, inviteMember, listMembers } from '$lib/server/workspace';

export const load: PageServerLoad = async ({ parent }) => {
  const parentData = await parent();
  return {
    members: await listMembers(parentData.workspace.id)
  };
};

export const actions: Actions = {
  invite: async ({ request, locals }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '').trim();
    const role = String(form.get('role') ?? 'member');

    if (!locals.user) {
      return fail(401, { error: 'Authentication required.' });
    }

    const workspace = await getWorkspaceContext(locals.user.id);

    if (!workspace) {
      return fail(401, { error: 'Workspace unavailable.' });
    }

    if (!email) {
      return fail(400, { error: 'Invite email is required.' });
    }

    if (role !== 'admin' && role !== 'member') {
      return fail(400, { error: 'Invalid role.' });
    }

    await inviteMember({
      organizationId: workspace.organization.id,
      email,
      role,
      actorUserId: locals.user.id
    });

    return { invited: true };
  }
};
