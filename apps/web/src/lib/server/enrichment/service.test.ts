import { describe, expect, it } from 'vitest';
import { validateEnrichmentPayload } from '$lib/server/enrichment/service';

describe('validateEnrichmentPayload', () => {
  it('accepts valid synchronous payloads', () => {
    const payload = validateEnrichmentPayload({
      items: [{ description: 'UBER *TRIP', amount: -19.48, currency: 'USD' }]
    });

    expect(payload.items).toHaveLength(1);
  });

  it('rejects rows without amount or direction', () => {
    expect(() =>
      validateEnrichmentPayload({
        items: [{ description: 'Missing amount' }]
      })
    ).toThrow('Each item requires amount or direction');
  });

  it('enforces item limits', () => {
    expect(() =>
      validateEnrichmentPayload(
        {
          items: [
            { description: 'A', amount: -1 },
            { description: 'B', amount: -1 }
          ]
        },
        1
      )
    ).toThrow();
  });
});
