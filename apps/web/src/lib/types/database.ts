export type JsonValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonValue | undefined }
  | JsonValue[];

type Timestamped = {
  created_at: string;
  updated_at: string;
};

type TableDefinition<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type ProfilesRow = Timestamped & {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  email: string | null;
  default_organization_id: string | null;
};

type OrganizationsRow = Timestamped & {
  id: string;
  name: string;
  slug: string;
  created_by: string;
  sandbox_quota: number;
};

type OrganizationMembersRow = Timestamped & {
  id: string;
  organization_id: string;
  user_id: string | null;
  invited_email: string | null;
  role: 'owner' | 'admin' | 'member';
  status: 'active' | 'invited';
};

type ApiKeysRow = Timestamped & {
  id: string;
  organization_id: string;
  created_by: string;
  name: string;
  key_prefix: string;
  key_hash: string;
  last_used_at: string | null;
  revoked_at: string | null;
};

type SubscriptionsRow = Timestamped & {
  id: string;
  organization_id: string;
  plan: 'sandbox' | 'growth' | 'scale' | 'enterprise';
  status: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  included_transactions: number;
  member_limit: number;
  sandbox_quota: number;
  current_period_start: string | null;
  current_period_end: string | null;
};

type UsageEventsRow = Timestamped & {
  id: string;
  organization_id: string;
  run_id: string | null;
  api_key_id: string | null;
  source: 'api' | 'csv' | 'demo';
  quantity: number;
  event_type: 'enrichment';
  metadata: JsonValue | null;
};

type EnrichmentRunsRow = Timestamped & {
  id: string;
  organization_id: string;
  created_by: string | null;
  source: 'api' | 'csv';
  input_count: number;
  success_count: number;
  failure_count: number;
  request_ip: string | null;
  status: string;
  metadata: JsonValue | null;
};

type EnrichmentItemsRow = Timestamped & {
  id: string;
  organization_id: string;
  run_id: string;
  input: JsonValue;
  normalized_key: string;
  merchant_name: string | null;
  merchant_domain: string | null;
  logo_url: string | null;
  category: string;
  subcategory: string;
  confidence: number;
  source: 'rule' | 'ai' | 'cache';
  status: 'ok' | 'needs_review';
  error: string | null;
};

type MerchantCacheRow = Timestamped & {
  id: string;
  normalized_key: string;
  merchant_name: string;
  merchant_domain: string | null;
  logo_url: string | null;
  category: string;
  subcategory: string;
  confidence: number;
  source: 'rule' | 'ai' | 'cache';
};

type MerchantOverridesRow = Timestamped & {
  id: string;
  organization_id: string;
  normalized_key: string;
  merchant_name: string;
  merchant_domain: string | null;
  logo_url: string | null;
  category: string;
  subcategory: string;
};

type CategoryTaxonomyRow = Timestamped & {
  id: string;
  category: string;
  subcategory: string;
  description: string;
};

type AuditEventsRow = Timestamped & {
  id: string;
  organization_id: string;
  actor_user_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  details: JsonValue | null;
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDefinition<
        ProfilesRow,
        {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          email?: string | null;
          default_organization_id?: string | null;
        },
        Partial<ProfilesRow>
      >;
      organizations: TableDefinition<
        OrganizationsRow,
        {
          id?: string;
          name: string;
          slug: string;
          created_by: string;
          sandbox_quota?: number;
        },
        Partial<OrganizationsRow>
      >;
      organization_members: TableDefinition<
        OrganizationMembersRow,
        {
          id?: string;
          organization_id: string;
          user_id?: string | null;
          invited_email?: string | null;
          role?: 'owner' | 'admin' | 'member';
          status?: 'active' | 'invited';
        },
        Partial<OrganizationMembersRow>
      >;
      api_keys: TableDefinition<
        ApiKeysRow,
        {
          id?: string;
          organization_id: string;
          created_by: string;
          name: string;
          key_prefix: string;
          key_hash: string;
          last_used_at?: string | null;
          revoked_at?: string | null;
        },
        Partial<ApiKeysRow>
      >;
      subscriptions: TableDefinition<
        SubscriptionsRow,
        {
          id?: string;
          organization_id: string;
          plan?: 'sandbox' | 'growth' | 'scale' | 'enterprise';
          status?: string;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          stripe_price_id?: string | null;
          included_transactions?: number;
          member_limit?: number;
          sandbox_quota?: number;
          current_period_start?: string | null;
          current_period_end?: string | null;
        },
        Partial<SubscriptionsRow>
      >;
      usage_events: TableDefinition<
        UsageEventsRow,
        {
          id?: string;
          organization_id: string;
          run_id?: string | null;
          api_key_id?: string | null;
          source: 'api' | 'csv' | 'demo';
          quantity: number;
          event_type?: 'enrichment';
          metadata?: JsonValue | null;
        },
        Partial<UsageEventsRow>
      >;
      enrichment_runs: TableDefinition<
        EnrichmentRunsRow,
        {
          id?: string;
          organization_id: string;
          created_by?: string | null;
          source: 'api' | 'csv';
          input_count: number;
          success_count?: number;
          failure_count?: number;
          request_ip?: string | null;
          status?: string;
          metadata?: JsonValue | null;
        },
        Partial<EnrichmentRunsRow>
      >;
      enrichment_items: TableDefinition<
        EnrichmentItemsRow,
        {
          id?: string;
          organization_id: string;
          run_id: string;
          input: JsonValue;
          normalized_key: string;
          merchant_name?: string | null;
          merchant_domain?: string | null;
          logo_url?: string | null;
          category: string;
          subcategory: string;
          confidence: number;
          source: 'rule' | 'ai' | 'cache';
          status: 'ok' | 'needs_review';
          error?: string | null;
        },
        Partial<EnrichmentItemsRow>
      >;
      merchant_cache: TableDefinition<
        MerchantCacheRow,
        {
          id?: string;
          normalized_key: string;
          merchant_name: string;
          merchant_domain?: string | null;
          logo_url?: string | null;
          category: string;
          subcategory: string;
          confidence: number;
          source: 'rule' | 'ai' | 'cache';
        },
        Partial<MerchantCacheRow>
      >;
      merchant_overrides: TableDefinition<
        MerchantOverridesRow,
        {
          id?: string;
          organization_id: string;
          normalized_key: string;
          merchant_name: string;
          merchant_domain?: string | null;
          logo_url?: string | null;
          category: string;
          subcategory: string;
        },
        Partial<MerchantOverridesRow>
      >;
      category_taxonomy: TableDefinition<
        CategoryTaxonomyRow,
        {
          id?: string;
          category: string;
          subcategory: string;
          description: string;
        },
        Partial<CategoryTaxonomyRow>
      >;
      audit_events: TableDefinition<
        AuditEventsRow,
        {
          id?: string;
          organization_id: string;
          actor_user_id?: string | null;
          action: string;
          target_type: string;
          target_id?: string | null;
          details?: JsonValue | null;
        },
        Partial<AuditEventsRow>
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
