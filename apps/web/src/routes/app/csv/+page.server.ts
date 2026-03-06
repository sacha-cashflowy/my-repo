import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { parseCsvText, resultsToCsv } from '$lib/server/csv';
import { runWorkspaceEnrichment } from '$lib/server/enrichment/service';
import { getWorkspaceContext } from '$lib/server/workspace';

const SAMPLE_CSV = `description,amount,currency,date
AMAZON MKTPLACE PMTS,-42.19,USD,2026-03-03
UBER *TRIP,-18.22,USD,2026-03-04
PAYROLL ACME INC,4200,USD,2026-03-01`;

export const load: PageServerLoad = async () => {
  return { sampleCsv: SAMPLE_CSV };
};

export const actions: Actions = {
  upload: async ({ request, locals, getClientAddress }) => {
    const form = await request.formData();
    const file = form.get('file');
    const inline = String(form.get('csv') ?? '').trim();
    const csv = file instanceof File && file.size > 0 ? await file.text() : inline;

    if (!locals.user) {
      return fail(401, { error: 'Authentication required.' });
    }

    const workspace = await getWorkspaceContext(locals.user.id);

    if (!workspace) {
      return fail(401, { error: 'Workspace unavailable.' });
    }

    const parsed = parseCsvText(csv, 1_000);

    if (parsed.rows.length === 0) {
      return fail(400, {
        error: parsed.errors[0] ?? 'Provide a valid CSV payload.',
        csv
      });
    }

    const run = await runWorkspaceEnrichment({
      organizationId: workspace.organization.id,
      createdBy: locals.user.id,
      items: parsed.rows,
      source: 'csv',
      requestIp: getClientAddress()
    });

    return {
      csv,
      parseErrors: parsed.errors,
      results: run.results,
      exportCsv: resultsToCsv(run.results)
    };
  }
};
