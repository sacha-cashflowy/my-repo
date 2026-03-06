export type BillingPlan = 'sandbox' | 'growth' | 'scale' | 'enterprise';

export type EnrichmentInput = {
  description: string;
  amount?: number;
  direction?: 'debit' | 'credit';
  currency?: string;
  date?: string;
  merchant_hint?: string;
  country?: string;
};

export type EnrichmentStatus = 'ok' | 'needs_review';
export type EnrichmentSource = 'rule' | 'ai' | 'cache';

export type EnrichmentResult = {
  input: EnrichmentInput;
  merchant_name: string | null;
  logo_url: string | null;
  category: string;
  subcategory: string;
  confidence: number;
  source: EnrichmentSource;
  status: EnrichmentStatus;
  error: string | null;
};

export type TaxonomyEntry = {
  category: string;
  subcategory: string;
  description: string;
};

export type CsvPreview = {
  rows: EnrichmentInput[];
  errors: string[];
};

export type ApiKeyRecord = {
  id: string;
  name: string;
  key_prefix: string;
  last_used_at: string | null;
  created_at: string;
  revoked_at: string | null;
};

export type UsageSummary = {
  used: number;
  included: number;
  overage: number;
  period_label: string;
};
