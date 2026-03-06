import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { resolveWorkspaceApiKey } from '$lib/server/api-keys';
import { runWorkspaceEnrichment, validateEnrichmentPayload } from '$lib/server/enrichment/service';

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
  const authorization = request.headers.get('authorization');

  if (!authorization?.startsWith('Bearer ')) {
    return json({ error: 'Missing Bearer token.' }, { status: 401 });
  }

  const token = authorization.replace('Bearer ', '').trim();
  const apiKey = await resolveWorkspaceApiKey(token);

  if (!apiKey) {
    return json({ error: 'Invalid API key.' }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  try {
    const parsed = validateEnrichmentPayload(payload);
    const run = await runWorkspaceEnrichment({
      organizationId: apiKey.organization_id,
      createdBy: null,
      apiKeyId: apiKey.id,
      items: parsed.items,
      source: 'api',
      requestIp: getClientAddress()
    });

    return json({
      results: run.results,
      meta: {
        run_id: run.runId,
        success_count: run.successCount,
        failure_count: run.failureCount,
        plan: run.plan
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Enrichment failed.';
    const status = /quota exceeded/i.test(message) ? 402 : /requires/i.test(message) ? 400 : 500;
    return json({ error: message }, { status });
  }
};
