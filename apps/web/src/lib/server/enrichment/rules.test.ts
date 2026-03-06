import { describe, expect, it } from 'vitest';
import { deriveMerchantName, matchRule, normalizeDescription } from '$lib/server/enrichment/rules';

describe('enrichment rules', () => {
  it('normalizes noisy transaction descriptions', () => {
    expect(normalizeDescription('uber *trip help.uber.com')).toBe('UBER TRIP HELP UBER COM');
  });

  it('matches known merchants', () => {
    const match = matchRule({ description: 'STARBUCKS 1234', amount: -6.45 });

    expect(match).toMatchObject({
      merchantName: 'Starbucks',
      category: 'food_drink',
      subcategory: 'coffee'
    });
  });

  it('derives a merchant when no rule exists', () => {
    const merchant = deriveMerchantName({ description: 'POS PURCHASE LOCAL BAKERY 4455', amount: -8.2 });

    expect(merchant).toBe('Local Bakery');
  });
});
