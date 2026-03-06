import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { createApiKey, listApiKeys, revokeApiKey } from '$lib/server/api-keys';
import { getWorkspaceContext } from '$lib/server/workspace';

export const load: PageServerLoad = async ({ parent }) => {
  const parentData = await parent();
  const keys = await listApiKeys(parentData.workspace.id);
  return { keys };
};

export const actions: Actions = {
  create: async ({ request, locals }) => {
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
      return fail(400, { error: 'API key name is required.' });
    }

    const created = await createApiKey({
      organizationId: workspace.organization.id,
      createdBy: locals.user.id,
      name
    });

    return {
      createdSecret: created.secret
    };
  },
  revoke: async ({ request, locals }) => {
    const form = await request.formData();
    const keyId = String(form.get('keyId') ?? '');

    if (!locals.user) {
      return fail(401, { error: 'Authentication required.' });
    }

    const workspace = await getWorkspaceContext(locals.user.id);

    if (!workspace) {
      return fail(401, { error: 'Workspace unavailable.' });
    }

    if (!keyId) {
      return fail(400, { error: 'Missing key ID.' });
    }

    await revokeApiKey({
      organizationId: workspace.organization.id,
      keyId,
      actorUserId: locals.user.id
    });

    return { revoked: true };
  }
};
