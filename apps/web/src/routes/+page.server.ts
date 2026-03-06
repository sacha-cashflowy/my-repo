import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { parseCsvText } from '$lib/server/csv';
import { consumeDemoAttempt } from '$lib/server/demo-rate-limit';
import { previewEnrichment } from '$lib/server/enrichment/service';

const SAMPLE_CSV = `description,amount,currency,date
UBER *TRIP HELP.UBER.COM,-19.48,USD,2026-03-05
STARBUCKS 12345,-6.45,USD,2026-03-04
PAYROLL ACME INC,4500,USD,2026-03-01`;

async function readCsvFromRequest(request: Request) {
  const formData = await request.formData();
  const inline = String(formData.get('csv') ?? '').trim();
  const file = formData.get('file');

  if (file instanceof File && file.size > 0) {
    return file.text();
  }

  return inline;
}

export const load: PageServerLoad = async () => {
  return {
    sampleCsv: SAMPLE_CSV
  };
};

export const actions: Actions = {
  demo: async ({ request, getClientAddress }) => {
    const address = getClientAddress();
    const rate = consumeDemoAttempt(address);

    if (!rate.allowed) {
      return fail(429, {
        demoErrors: ['Anonymous demo rate limit reached. Try again in 15 minutes.']
      });
    }

    const csv = await readCsvFromRequest(request);
    const preview = parseCsvText(csv, 5);

    if (preview.rows.length === 0) {
      return fail(400, {
        demoErrors: preview.errors.length > 0 ? preview.errors : ['Provide up to 5 CSV rows to run the demo.'],
        demoCsv: csv || SAMPLE_CSV
      });
    }

    const { results } = await previewEnrichment(preview.rows);

    return {
      demoCsv: csv,
      demoErrors: preview.errors,
      demoResults: results,
      demoRemaining: rate.remaining
    };
  }
};
