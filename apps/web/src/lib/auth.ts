import { randomUUID } from 'node:crypto';
import { getRequestEvent } from '$app/server';
import { betterAuth } from 'better-auth';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { Pool } from 'pg';
import { getServerConfig } from '$lib/server/env';

const config = getServerConfig();

const pool = new Pool({
  connectionString: config.databaseUrl
});

export const auth = betterAuth({
  database: pool,
  baseURL: config.betterAuthUrl,
  secret: config.betterAuthSecret,
  advanced: {
    database: {
      generateId: () => randomUUID()
    }
  },
  socialProviders: {
    google: {
      clientId: config.googleClientId,
      clientSecret: config.googleClientSecret,
      prompt: 'select_account'
    },
    github: {
      clientId: config.githubClientId,
      clientSecret: config.githubClientSecret,
      scope: ['read:user', 'user:email']
    }
  },
  plugins: [sveltekitCookies(getRequestEvent)]
});
