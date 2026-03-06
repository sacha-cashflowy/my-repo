<script lang="ts">
  import type { BillingPlan } from '$lib/types/enrichment';
  import type { PlanDefinition } from '$lib/config/pricing';

  export let plans: PlanDefinition[] = [];
  export let currentPlan: BillingPlan | null = null;
  export let billingMode: 'landing' | 'app' = 'landing';
</script>

<div class="pricing-grid">
  {#each plans as plan}
    <article class:highlight={plan.highlight} class="panel pricing-card">
      <div class="card-header">
        <div>
          <p class="eyebrow">{plan.name}</p>
          <h3>{plan.priceLabel}</h3>
        </div>
        {#if currentPlan === plan.id}
          <span class="tag">Current plan</span>
        {/if}
      </div>
      <p class="muted">{plan.blurb}</p>
      <ul>
        <li>{plan.includedTransactions === 0 ? 'Custom volume' : `${plan.includedTransactions.toLocaleString()} included transactions`}</li>
        <li>{plan.overageLabel}</li>
        <li>{plan.seats}</li>
      </ul>
      {#if billingMode === 'landing'}
        <a class:secondary={plan.id !== 'growth'} class="button" href={plan.id === 'enterprise' ? 'mailto:sales@transaction.finance' : '/login'}>{plan.id === 'enterprise' ? 'Contact sales' : 'Start now'}</a>
      {:else}
        {#if plan.id === 'enterprise'}
          <a class="button secondary" href="mailto:sales@transaction.finance">Contact sales</a>
        {:else}
          <form action="/api/stripe/checkout" method="POST">
            <input type="hidden" name="plan" value={plan.id} />
            <button class:secondary={plan.id !== 'growth'} type="submit" disabled={plan.id === currentPlan || plan.id === 'sandbox'}>
              {plan.id === currentPlan ? 'Current plan' : plan.id === 'sandbox' ? 'Sandbox default' : 'Choose plan'}
            </button>
          </form>
        {/if}
      {/if}
    </article>
  {/each}
</div>

<style>
  .pricing-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1rem;
  }

  .pricing-card {
    padding: 1.4rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .pricing-card.highlight {
    border-color: rgba(110, 231, 200, 0.44);
    transform: translateY(-0.35rem);
  }

  .card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }

  h3,
  p,
  ul {
    margin: 0;
  }

  h3 {
    font-size: 2rem;
  }

  ul {
    padding-left: 1.2rem;
    color: var(--muted);
    display: grid;
    gap: 0.7rem;
  }
</style>
