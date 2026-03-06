<script lang="ts">
  import PricingTable from '$lib/components/PricingTable.svelte';
  import { PLAN_DEFINITIONS } from '$lib/config/pricing';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';

  let { data } = $props();

  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';
</script>

<section class="space-y-6">
  <div class="space-y-2">
    <p class="eyebrow">Billing</p>
    <h1 class="text-4xl tracking-[-0.06em] sm:text-5xl">Subscriptions and Stripe self-service</h1>
    <p class="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
      Sandbox is created automatically. Use Checkout to upgrade and Billing Portal to manage card details or cancellations.
    </p>
  </div>

  {#if data.checkoutStatus}
    <div
      class={`rounded-2xl border px-4 py-3 text-sm ${
        data.checkoutStatus === 'success'
          ? 'border-primary/25 bg-primary/10 text-primary'
          : 'border-accent/30 bg-accent/10 text-accent'
      }`}
    >
      {data.checkoutStatus === 'success' ? 'Stripe checkout completed successfully.' : 'Stripe checkout was canceled.'}
    </div>
  {/if}

  <Card class={surfaceClass}>
    <CardHeader class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div class="space-y-2">
        <p class="eyebrow">Current plan</p>
        <CardTitle class="text-3xl tracking-[-0.05em]">{data.subscription?.plan ?? 'sandbox'}</CardTitle>
        <CardDescription class="text-sm leading-6 text-muted-foreground">
          {data.usage.used.toLocaleString()} of {data.usage.included.toLocaleString()} transactions used.
        </CardDescription>
      </div>

      <div class="flex flex-wrap gap-3">
        <Badge variant="secondary" class="border-primary/20 bg-primary/15 px-4 py-1.5 text-primary">
          {data.subscription?.plan ?? 'sandbox'}
        </Badge>

        {#if data.subscription?.stripe_customer_id}
          <form action="/api/stripe/portal" method="POST">
            <Button type="submit" variant="outline" class="border-white/10 bg-white/5 hover:bg-white/10">
              Open billing portal
            </Button>
          </form>
        {/if}
      </div>
    </CardHeader>

    <CardContent class="grid gap-3 md:grid-cols-3">
      <div class="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm leading-6 text-muted-foreground">
        Sandbox includes 1,000 lifetime transactions with one workspace member.
      </div>
      <div class="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm leading-6 text-muted-foreground">
        Growth and Scale support metered overage after the included monthly volume is exhausted.
      </div>
      <div class="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm leading-6 text-muted-foreground">
        Stripe webhooks keep subscription state in sync with the workspace.
      </div>
    </CardContent>
  </Card>

  <PricingTable plans={PLAN_DEFINITIONS} currentPlan={data.subscription?.plan ?? 'sandbox'} billingMode="app" />
</section>
