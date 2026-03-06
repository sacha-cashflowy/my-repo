import { describe, expect, it } from 'vitest';
import { parseCsvText, resultsToCsv } from '$lib/server/csv';

describe('parseCsvText', () => {
  it('parses valid CSV rows', () => {
    const parsed = parseCsvText(`description,amount,currency\nUBER *TRIP,-19.48,USD\nSTARBUCKS,-6.45,USD`);

    expect(parsed.errors).toEqual([]);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]).toMatchObject({ description: 'UBER *TRIP', amount: -19.48, currency: 'USD' });
  });

  it('enforces amount or direction', () => {
    const parsed = parseCsvText(`description,currency\nMissing amount,USD`);

    expect(parsed.rows).toHaveLength(0);
    expect(parsed.errors[0]).toContain('missing amount or direction');
  });

  it('exports enriched rows back to CSV', () => {
    const csv = resultsToCsv([
      {
        input: { description: 'UBER', amount: -12 },
        merchant_name: 'Uber',
        logo_url: 'https://img.logo.dev/uber.com',
        category: 'transport',
        subcategory: 'rideshare',
        confidence: 0.99,
        source: 'rule',
        status: 'ok',
        error: null
      }
    ]);

    expect(csv).toContain('merchant_name');
    expect(csv).toContain('Uber');
  });
});
