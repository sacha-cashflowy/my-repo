<script lang="ts">
  import { Github, ShieldCheck } from '@lucide/svelte';
  import { authClient } from '$lib/auth-client';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';

  let pending: 'google' | 'github' | null = null;
  let authError = '';

  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';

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

<main class="flex min-h-screen items-center justify-center px-4 py-8">
  <Card class={`${surfaceClass} w-full max-w-xl`}>
    <CardHeader class="gap-5">
      <div class="flex items-center justify-between gap-4">
        <Badge variant="secondary" class="border-primary/20 bg-primary/15 text-primary">Better Auth</Badge>
        <a href="/" class="text-sm text-muted-foreground hover:text-foreground">Back to landing page</a>
      </div>

      <div class="space-y-3">
        <p class="eyebrow">Sign in</p>
        <CardTitle class="text-4xl tracking-[-0.06em] sm:text-5xl">Use Google or GitHub to open your workspace.</CardTitle>
        <CardDescription class="text-base leading-7 text-muted-foreground">
          Your first successful login creates a sandbox workspace automatically, including API keys, CSV testing, and billing defaults.
        </CardDescription>
      </div>
    </CardHeader>

    <CardContent class="space-y-5">
      <div class="grid gap-3">
        <Button type="button" size="lg" class="justify-between" onclick={() => signIn('google')} disabled={pending !== null}>
          <span>Continue with Google</span>
          <span class="text-xs uppercase tracking-[0.22em] text-primary-foreground/75">
            {pending === 'google' ? 'Redirecting' : 'OAuth'}
          </span>
        </Button>

        <Button
          type="button"
          size="lg"
          variant="outline"
          class="justify-between border-white/10 bg-white/5 hover:bg-white/10"
          onclick={() => signIn('github')}
          disabled={pending !== null}
        >
          <span class="inline-flex items-center gap-2">
            <Github class="size-4" />
            Continue with GitHub
          </span>
          <span class="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            {pending === 'github' ? 'Redirecting' : 'OAuth'}
          </span>
        </Button>
      </div>

      {#if authError}
        <div class="rounded-2xl border border-destructive/35 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {authError}
        </div>
      {/if}

      <div class="rounded-2xl border border-white/10 bg-black/10 px-4 py-4 text-sm leading-6 text-muted-foreground">
        <div class="inline-flex items-center gap-2 font-medium text-foreground">
          <ShieldCheck class="size-4 text-primary" />
          Sandbox provisioning
        </div>
        <p class="mt-2">After sign-in, the app creates a workspace, assigns the default sandbox plan, and routes you straight into the control plane.</p>
      </div>
    </CardContent>
  </Card>
</main>
