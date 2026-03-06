<script lang="ts">
  import PricingTable from '$lib/components/PricingTable.svelte';
  import { PLAN_DEFINITIONS } from '$lib/config/pricing';

  let { data } = $props();
</script>

<section class="grid page">
  <div>
    <p class="eyebrow">Billing</p>
    <h1>Subscriptions and Stripe self-service</h1>
    <p class="muted">Sandbox is created automatically. Use Checkout to upgrade and Billing Portal to manage card details or cancellations.</p>
  </div>

  {#if data.checkoutStatus}
    <div class="panel banner">
      <p>{data.checkoutStatus === 'success' ? 'Stripe checkout completed successfully.' : 'Stripe checkout was canceled.'}</p>
    </div>
  {/if}

  <section class="panel section">
    <div class="current-plan">
      <div>
        <p class="eyebrow">Current plan</p>
        <h2>{data.subscription?.plan ?? 'sandbox'}</h2>
        <p class="muted">{data.usage.used.toLocaleString()} of {data.usage.included.toLocaleString()} transactions used.</p>
      </div>
      {#if data.subscription?.stripe_customer_id}
        <form action="/api/stripe/portal" method="POST">
          <button class="secondary" type="submit">Open billing portal</button>
        </form>
      {/if}
    </div>
  </section>

  <PricingTable plans={PLAN_DEFINITIONS} currentPlan={data.subscription?.plan ?? 'sandbox'} billingMode="app" />
</section>

<style>
  .page,
  .section {
    gap: 1rem;
  }

  .banner,
  .section {
    padding: 1.3rem;
  }

  .current-plan {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    align-items: center;
  }

  h2 {
    margin: 0.25rem 0;
  }

  @media (max-width: 720px) {
    .current-plan {
      flex-direction: column;
      align-items: flex-start;
    }
  }
</style>
