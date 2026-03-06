<script lang="ts">
  let { data } = $props();
</script>

<section class="grid page">
  <div>
    <p class="eyebrow">Runs</p>
    <h1>Execution history</h1>
    <p class="muted">Every API and CSV run stores counts, status, and enriched row history.</p>
  </div>

  <section class="panel section">
    <h2>Runs</h2>
    {#if data.runs.length === 0}
      <div class="empty-state">No runs yet.</div>
    {:else}
      <table class="table">
        <thead>
          <tr>
            <th>Created</th>
            <th>Source</th>
            <th>Rows</th>
            <th>Success</th>
            <th>Failures</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {#each data.runs as run}
            <tr>
              <td>{new Date(run.created_at).toLocaleString()}</td>
              <td>{run.source}</td>
              <td>{run.input_count}</td>
              <td>{run.success_count}</td>
              <td>{run.failure_count}</td>
              <td><span class="tag">{run.status}</span></td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </section>

  <section class="panel section">
    <h2>Recent items</h2>
    {#if data.recentItems.length === 0}
      <div class="empty-state">No enriched rows stored yet.</div>
    {:else}
      <table class="table">
        <thead>
          <tr>
            <th>Created</th>
            <th>Merchant</th>
            <th>Category</th>
            <th>Confidence</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {#each data.recentItems as item}
            <tr>
              <td>{new Date(item.created_at).toLocaleString()}</td>
              <td>{item.merchant_name ?? 'Unknown merchant'}</td>
              <td>{item.category} / {item.subcategory}</td>
              <td>{Math.round(item.confidence * 100)}%</td>
              <td><span class="tag">{item.status}</span></td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </section>
</section>

<style>
  .page,
  .section {
    gap: 1rem;
  }

  .section {
    padding: 1.3rem;
  }

  h2 {
    margin-top: 0;
  }
</style>
