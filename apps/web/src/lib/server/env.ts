import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

export function getPublicConfig() {
  return {
    supabaseUrl: publicEnv.PUBLIC_SUPABASE_URL ?? '',
    siteUrl: publicEnv.PUBLIC_SITE_URL ?? 'http://localhost:5173',
    docsUrl: publicEnv.PUBLIC_DOCS_URL ?? 'http://localhost:3001'
  };
}

export function getServerConfig() {
  return {
    databaseUrl: privateEnv.DATABASE_URL ?? '',
    betterAuthUrl: privateEnv.BETTER_AUTH_URL ?? publicEnv.PUBLIC_SITE_URL ?? 'http://localhost:5173',
    betterAuthSecret: privateEnv.BETTER_AUTH_SECRET ?? '',
    googleClientId: privateEnv.GOOGLE_CLIENT_ID ?? '',
    googleClientSecret: privateEnv.GOOGLE_CLIENT_SECRET ?? '',
    githubClientId: privateEnv.GITHUB_CLIENT_ID ?? '',
    githubClientSecret: privateEnv.GITHUB_CLIENT_SECRET ?? '',
    supabaseServiceRoleKey: privateEnv.SUPABASE_SERVICE_ROLE_KEY ?? '',
    openAiApiKey: privateEnv.OPENAI_API_KEY ?? '',
    logoDevToken: privateEnv.LOGO_DEV_TOKEN ?? '',
    stripeSecretKey: privateEnv.STRIPE_SECRET_KEY ?? '',
    stripeWebhookSecret: privateEnv.STRIPE_WEBHOOK_SECRET ?? '',
    stripePriceGrowth: privateEnv.STRIPE_PRICE_GROWTH ?? '',
    stripePriceScale: privateEnv.STRIPE_PRICE_SCALE ?? ''
  };
}

export function assertPublicSupabaseConfig() {
  const config = getPublicConfig();

  if (!config.supabaseUrl) {
    throw new Error('Missing PUBLIC_SUPABASE_URL.');
  }

  return config;
}

export function assertServiceRoleConfig() {
  const config = getServerConfig();
  const publicConfig = assertPublicSupabaseConfig();

  if (!config.supabaseServiceRoleKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY.');
  }

  return { ...config, supabaseUrl: publicConfig.supabaseUrl };
}
