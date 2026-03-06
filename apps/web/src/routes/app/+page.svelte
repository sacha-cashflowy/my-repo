<script lang="ts">
  import MetricCard from '$lib/components/MetricCard.svelte';

  let { data } = $props();
</script>

<div class="grid page">
  <section class="page-head">
    <div>
      <p class="eyebrow">Overview</p>
      <h1>{data.workspace.name}</h1>
      <p class="muted">API-first workspace for enrichment, billing, members, and CSV validation.</p>
    </div>
    <a class="button secondary" href={data.docsUrl} target="_blank" rel="noreferrer">Open docs</a>
  </section>

  <section class="grid metrics">
    <MetricCard label="Current plan" value={data.subscription?.plan ?? 'sandbox'} detail={data.usage.period_label} />
    <MetricCard
      label="Usage"
      value={`${data.usage.used.toLocaleString()} / ${data.usage.included.toLocaleString()}`}
      detail={data.usage.overage > 0 ? `${data.usage.overage.toLocaleString()} transactions in overage` : 'No overage yet'}
    />
    <MetricCard label="Active API keys" value={String(data.apiKeyCount)} detail="Shared at the workspace level." />
  </section>

  <section class="panel section">
    <div class="section-head">
      <div>
        <p class="eyebrow">Recent runs</p>
        <h2>Latest ingestion history</h2>
      </div>
      <a class="button secondary" href="/app/runs">See all runs</a>
    </div>

    {#if data.recentRuns.length === 0}
      <div class="empty-state">No enrichment runs yet. Start with a CSV upload or an API call.</div>
    {:else}
      <table class="table">
        <thead>
          <tr>
            <th>Created</th>
            <th>Source</th>
            <th>Input rows</th>
            <th>Success</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {#each data.recentRuns as run}
            <tr>
              <td>{new Date(run.created_at).toLocaleString()}</td>
              <td>{run.source}</td>
              <td>{run.input_count}</td>
              <td>{run.success_count}</td>
              <td><span class="tag">{run.status}</span></td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </section>
</div>

<style>
  .page {
    gap: 1rem;
  }

  .page-head,
  .section-head {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    align-items: flex-start;
  }

  h1,
  h2,
  p {
    margin: 0;
  }

  h1 {
    font-size: clamp(2.1rem, 5vw, 3.2rem);
  }

  .metrics {
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  }

  .section {
    padding: 1.3rem;
  }

  @media (max-width: 720px) {
    .page-head,
    .section-head {
      flex-direction: column;
    }
  }
</style>
