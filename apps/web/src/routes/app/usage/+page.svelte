<script lang="ts">
  let { data } = $props();
  const maxQuantity = $derived(Math.max(1, ...(data.dailySeries?.map((point) => point.quantity) ?? [1])));
</script>

<section class="grid page">
  <div>
    <p class="eyebrow">Usage</p>
    <h1>Metered transaction volume</h1>
    <p class="muted">{data.usage.period_label}. Overage begins only after included transactions are exhausted on paid plans.</p>
  </div>

  <section class="grid metrics">
    <article class="panel metric">
      <p class="eyebrow">Used</p>
      <strong>{data.usage.used.toLocaleString()}</strong>
    </article>
    <article class="panel metric">
      <p class="eyebrow">Included</p>
      <strong>{data.usage.included.toLocaleString()}</strong>
    </article>
    <article class="panel metric">
      <p class="eyebrow">Overage</p>
      <strong>{data.usage.overage.toLocaleString()}</strong>
    </article>
  </section>

  <section class="panel section">
    <h2>Daily usage</h2>
    {#if data.dailySeries.length === 0}
      <div class="empty-state">No usage events yet.</div>
    {:else}
      <div class="bars">
        {#each data.dailySeries as point}
          <div class="bar-row">
            <span>{point.date}</span>
            <div class="bar-track">
              <div class="bar-fill" style={`width:${Math.max(8, (point.quantity / maxQuantity) * 100)}%`}></div>
            </div>
            <strong>{point.quantity}</strong>
          </div>
        {/each}
      </div>
    {/if}
  </section>

  <section class="panel section">
    <h2>Recent metering events</h2>
    <table class="table">
      <thead>
        <tr>
          <th>Created</th>
          <th>Source</th>
          <th>Quantity</th>
        </tr>
      </thead>
      <tbody>
        {#each data.usageEvents as event}
          <tr>
            <td>{new Date(event.created_at).toLocaleString()}</td>
            <td>{event.source}</td>
            <td>{event.quantity}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>
</section>

<style>
  .page,
  .section {
    gap: 1rem;
  }

  .metrics {
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  }

  .metric {
    padding: 1.2rem;
  }

  strong {
    font-size: 2.2rem;
  }

  .bars {
    display: grid;
    gap: 0.8rem;
  }

  .bar-row {
    display: grid;
    grid-template-columns: 100px 1fr auto;
    gap: 0.8rem;
    align-items: center;
  }

  .bar-track {
    height: 14px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.07);
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--brand), #7bd0ff);
  }
</style>
