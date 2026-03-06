<script lang="ts">
  import { goto } from '$app/navigation';
  import {
    Activity,
    CreditCard,
    FileSpreadsheet,
    History,
    KeyRound,
    LayoutDashboard,
    LogOut,
    Settings,
    Users
  } from '@lucide/svelte';
  import { authClient } from '$lib/auth-client';
  import { Avatar, AvatarFallback } from '$lib/components/ui/avatar';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Separator } from '$lib/components/ui/separator';

  export let organization: { name: string; slug: string };
  export let pathname = '/app';

  let signingOut = false;

  const navItems = [
    { href: '/app', label: 'Overview', icon: LayoutDashboard },
    { href: '/app/api-keys', label: 'API keys', icon: KeyRound },
    { href: '/app/csv', label: 'CSV lab', icon: FileSpreadsheet },
    { href: '/app/runs', label: 'Runs', icon: History },
    { href: '/app/usage', label: 'Usage', icon: Activity },
    { href: '/app/billing', label: 'Billing', icon: CreditCard },
    { href: '/app/members', label: 'Members', icon: Users },
    { href: '/app/settings', label: 'Settings', icon: Settings }
  ];

  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';

  function isActive(href: string) {
    return pathname === href || (href !== '/app' && pathname.startsWith(`${href}/`));
  }

  function getInitials(name: string) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  async function signOut() {
    signingOut = true;
    await authClient.signOut({
      fetchOptions: {
        onSuccess: async () => {
          await goto('/login');
        }
      }
    });
    signingOut = false;
  }
</script>

<div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
  <div class="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
    <aside class="min-w-0">
      <Card class={`${surfaceClass} lg:sticky lg:top-6`}>
        <CardHeader class="gap-5">
          <div class="flex items-start justify-between gap-4">
            <Avatar class="size-11 border border-white/15">
              <AvatarFallback class="bg-primary text-sm font-semibold text-primary-foreground">
                {getInitials(organization.name)}
              </AvatarFallback>
            </Avatar>
            <Badge variant="secondary" class="border-primary/20 bg-primary/15 text-primary">Workspace</Badge>
          </div>

          <div class="space-y-2">
            <CardTitle class="text-2xl tracking-[-0.05em]">{organization.name}</CardTitle>
            <CardDescription class="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground/90">
              {organization.slug}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent class="space-y-4 px-3 pb-3">
          <div class="rounded-2xl border border-white/10 bg-black/10 px-4 py-3">
            <p class="eyebrow">Control plane</p>
            <p class="mt-2 text-sm leading-6 text-muted-foreground">
              Run agent-facing API traffic, validate CSV uploads, and manage billing from one workspace.
            </p>
          </div>

          <Separator class="bg-white/10" />

          <nav class="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
            {#each navItems as item}
              {@const Icon = item.icon}
              <Button
                href={item.href}
                variant={isActive(item.href) ? 'secondary' : 'ghost'}
                class={`h-11 justify-start rounded-xl px-3 ${
                  isActive(item.href)
                    ? 'bg-primary/15 text-primary hover:bg-primary/20 hover:text-primary'
                    : 'text-muted-foreground hover:bg-white/10 hover:text-foreground'
                }`}
              >
                <Icon class="size-4" />
                <span>{item.label}</span>
              </Button>
            {/each}
          </nav>
        </CardContent>

        <CardFooter class="flex-col items-stretch gap-3 border-t border-white/10 pt-4">
          <div class="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-6 text-muted-foreground">
            Sandbox workspaces are created automatically on first sign-in.
          </div>
          <Button
            type="button"
            variant="outline"
            class="w-full justify-start gap-2 border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
            onclick={signOut}
            disabled={signingOut}
          >
            <LogOut class="size-4" />
            {signingOut ? 'Signing out...' : 'Sign out'}
          </Button>
        </CardFooter>
      </Card>
    </aside>

    <div class="min-w-0">
      <slot />
    </div>
  </div>
</div>
