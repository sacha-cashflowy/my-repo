<script lang="ts">
  import UploadResultsTable from '$lib/components/UploadResultsTable.svelte';
  let { data, form } = $props();
</script>

<section class="grid page">
  <div>
    <p class="eyebrow">CSV lab</p>
    <h1>Upload and enrich up to 1,000 rows synchronously.</h1>
    <p class="muted">Use this view to validate merchant matching before deploying agent or product integrations.</p>
  </div>

  <section class="panel section">
    <form class="grid" method="POST" action="?/upload" enctype="multipart/form-data">
      <label>
        <span class="muted">CSV text</span>
        <textarea name="csv">{form?.csv ?? data.sampleCsv}</textarea>
      </label>
      <label>
        <span class="muted">Or upload a file</span>
        <input class="field" type="file" name="file" accept=".csv,text/csv" />
      </label>
      <button type="submit">Enrich CSV</button>
    </form>

    {#if form?.error}
      <p class="error">{form.error}</p>
    {/if}

    {#if form?.parseErrors?.length}
      <div class="panel notes">
        <p class="eyebrow">Parse notes</p>
        <ul>
          {#each form.parseErrors as issue}
            <li>{issue}</li>
          {/each}
        </ul>
      </div>
    {/if}

    {#if form?.exportCsv}
      <a class="button secondary" href={`data:text/csv;charset=utf-8,${encodeURIComponent(form.exportCsv)}`} download="enriched-transactions.csv">
        Download enriched CSV
      </a>
    {/if}
  </section>

  <UploadResultsTable results={form?.results ?? []} />
</section>

<style>
  .page,
  .section {
    gap: 1rem;
  }

  .section {
    padding: 1.3rem;
  }

  .error {
    color: var(--danger);
  }

  .notes {
    padding: 1rem;
  }
</style>
