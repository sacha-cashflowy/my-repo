<script lang="ts">
  import { authClient } from '$lib/auth-client';

  let pending: 'google' | 'github' | null = null;
  let authError = '';

  async function signIn(provider: 'google' | 'github') {
    pending = provider;
    authError = '';

    const response = await authClient.signIn.social({
      provider,
      callbackURL: '/app'
    });

    if (response.error) {
      authError = response.error.message ?? 'Authentication failed.';
      pending = null;
    }
  }
</script>

<main class="login-shell">
  <section class="panel login-card">
    <p class="eyebrow">Sign in</p>
    <h1>Use Better Auth with your Google or GitHub account.</h1>
    <p class="muted">Your first successful login creates a sandbox workspace automatically.</p>

    <div class="button-stack">
      <button type="button" onclick={() => signIn('google')} disabled={pending !== null}>
        {pending === 'google' ? 'Redirecting...' : 'Continue with Google'}
      </button>
      <button class="secondary" type="button" onclick={() => signIn('github')} disabled={pending !== null}>
        {pending === 'github' ? 'Redirecting...' : 'Continue with GitHub'}
      </button>
    </div>

    {#if authError}
      <p class="error">{authError}</p>
    {/if}

    <a class="muted" href="/">Back to landing page</a>
  </section>
</main>

<style>
  .login-shell {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 1rem;
  }

  .login-card {
    width: min(560px, 100%);
    padding: 1.6rem;
  }

  h1 {
    margin: 0.5rem 0;
    font-size: clamp(2rem, 5vw, 3rem);
    line-height: 0.98;
  }

  .button-stack {
    display: grid;
    gap: 0.75rem;
    margin: 1.25rem 0;
  }

  .error {
    color: var(--danger);
  }
</style>
