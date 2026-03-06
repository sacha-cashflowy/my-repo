import type { EnrichmentInput } from '$lib/types/enrichment';

export type RuleMatch = {
  normalizedKey: string;
  merchantName: string;
  domain: string | null;
  category: string;
  subcategory: string;
  confidence: number;
  source: 'rule';
};

const ruleCatalog: Array<{
  pattern: RegExp;
  merchantName: string;
  domain: string | null;
  category: string;
  subcategory: string;
  confidence: number;
}> = [
  { pattern: /UBER|LYFT/, merchantName: 'Uber', domain: 'uber.com', category: 'transport', subcategory: 'rideshare', confidence: 0.97 },
  { pattern: /STARBUCKS/, merchantName: 'Starbucks', domain: 'starbucks.com', category: 'food_drink', subcategory: 'coffee', confidence: 0.97 },
  { pattern: /AMAZON|AMZN/, merchantName: 'Amazon', domain: 'amazon.com', category: 'shopping', subcategory: 'ecommerce', confidence: 0.95 },
  { pattern: /NETFLIX/, merchantName: 'Netflix', domain: 'netflix.com', category: 'entertainment', subcategory: 'streaming', confidence: 0.97 },
  { pattern: /SPOTIFY/, merchantName: 'Spotify', domain: 'spotify.com', category: 'entertainment', subcategory: 'streaming', confidence: 0.97 },
  { pattern: /SHELL|CHEVRON|EXXON/, merchantName: 'Fuel Merchant', domain: null, category: 'transport', subcategory: 'fuel', confidence: 0.9 },
  { pattern: /WALMART|TARGET|COSTCO/, merchantName: 'Retail Merchant', domain: null, category: 'shopping', subcategory: 'retail', confidence: 0.88 },
  { pattern: /PAYPAL|VENMO|CASH APP/, merchantName: 'P2P Transfer', domain: null, category: 'transfers', subcategory: 'p2p', confidence: 0.87 },
  { pattern: /AIRBNB/, merchantName: 'Airbnb', domain: 'airbnb.com', category: 'travel', subcategory: 'hotels', confidence: 0.95 },
  { pattern: /OPENAI/, merchantName: 'OpenAI', domain: 'openai.com', category: 'services', subcategory: 'software', confidence: 0.94 },
  { pattern: /GOOGLE CLOUD|GCP/, merchantName: 'Google Cloud', domain: 'cloud.google.com', category: 'services', subcategory: 'software', confidence: 0.95 },
  { pattern: /APPLE\.COM\/BILL|APPLE BILL/, merchantName: 'Apple', domain: 'apple.com', category: 'services', subcategory: 'subscriptions', confidence: 0.86 }
];

const noisePatterns = [
  /\b(POS|DEBIT|CREDIT|CARD|PURCHASE|PAYMENT|ACH|AUTH|ONLINE|PENDING|REF|HELP|COM|WWW)\b/g,
  /\b\d{2,}\b/g,
  /[*#/_-]+/g,
  /\s{2,}/g
];

function titleCase(input: string) {
  return input
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function normalizeDescription(description: string, merchantHint?: string) {
  const source = merchantHint?.trim() || description;
  const upper = source.toUpperCase().replace(/\s+/g, ' ').trim();
  return upper.replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function deriveMerchantName(input: EnrichmentInput) {
  const normalized = normalizeDescription(input.description, input.merchant_hint);
  const denoised = noisePatterns.reduce((value, pattern) => value.replace(pattern, ' '), normalized).trim();
  const candidate = denoised
    .split(' ')
    .filter((segment) => segment.length > 1)
    .slice(0, 3)
    .join(' ');

  return titleCase(candidate || normalized);
}

export function matchRule(input: EnrichmentInput): RuleMatch | null {
  const normalizedKey = normalizeDescription(input.description, input.merchant_hint);

  for (const rule of ruleCatalog) {
    if (rule.pattern.test(normalizedKey)) {
      return {
        normalizedKey,
        merchantName: rule.merchantName,
        domain: rule.domain,
        category: rule.category,
        subcategory: rule.subcategory,
        confidence: rule.confidence,
        source: 'rule'
      };
    }
  }

  return null;
}
