<script lang="ts">
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '$lib/components/ui/card';
  import type { BillingPlan } from '$lib/types/enrichment';
  import type { PlanDefinition } from '$lib/config/pricing';

  export let plans: PlanDefinition[] = [];
  export let currentPlan: BillingPlan | null = null;
  export let billingMode: 'landing' | 'app' = 'landing';
</script>

<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
  {#each plans as plan}
    <Card
      class={`flex h-full flex-col border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur ${
        plan.highlight ? 'border-primary/50 bg-primary/8 shadow-primary/10' : ''
      }`}
    >
      <CardHeader class="gap-4">
        <div class="flex items-start justify-between gap-3">
          <div class="space-y-2">
            <p class="eyebrow">{plan.name}</p>
            <CardTitle class="text-3xl tracking-[-0.06em]">{plan.priceLabel}</CardTitle>
          </div>
        {#if currentPlan === plan.id}
            <Badge variant="secondary" class="border-primary/20 bg-primary/15 text-primary">Current</Badge>
        {/if}
        </div>
        <CardDescription class="leading-6 text-muted-foreground">{plan.blurb}</CardDescription>
      </CardHeader>
      <CardContent class="flex-1">
        <ul class="grid gap-3 text-sm leading-6 text-muted-foreground">
        <li>{plan.includedTransactions === 0 ? 'Custom volume' : `${plan.includedTransactions.toLocaleString()} included transactions`}</li>
        <li>{plan.overageLabel}</li>
        <li>{plan.seats}</li>
      </ul>
      </CardContent>
      <CardFooter class="mt-auto">
      {#if billingMode === 'landing'}
          <Button
            class="w-full"
            href={plan.id === 'enterprise' ? 'mailto:sales@transaction.finance' : '/login'}
            variant={plan.id === 'growth' ? 'default' : 'outline'}
          >
            {plan.id === 'enterprise' ? 'Contact sales' : 'Start now'}
          </Button>
      {:else}
        {#if plan.id === 'enterprise'}
            <Button class="w-full" href="mailto:sales@transaction.finance" variant="outline">Contact sales</Button>
        {:else}
            <form action="/api/stripe/checkout" method="POST" class="w-full">
            <input type="hidden" name="plan" value={plan.id} />
              <Button class="w-full" variant={plan.id === 'growth' ? 'default' : 'outline'} type="submit" disabled={plan.id === currentPlan || plan.id === 'sandbox'}>
              {plan.id === currentPlan ? 'Current plan' : plan.id === 'sandbox' ? 'Sandbox default' : 'Choose plan'}
              </Button>
          </form>
        {/if}
      {/if}
      </CardFooter>
    </Card>
  {/each}
</div>
