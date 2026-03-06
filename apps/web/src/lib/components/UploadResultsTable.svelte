<script lang="ts">
  import type { EnrichmentResult } from '$lib/types/enrichment';

  export let results: EnrichmentResult[] = [];
</script>

{#if results.length === 0}
  <div class="empty-state">No enriched rows yet.</div>
{:else}
  <div class="panel table-wrap">
    <table class="table">
      <thead>
        <tr>
          <th>Description</th>
          <th>Merchant</th>
          <th>Category</th>
          <th>Confidence</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {#each results as result}
          <tr>
            <td>{result.input.description}</td>
            <td>
              <div>{result.merchant_name ?? 'Unknown merchant'}</div>
              {#if result.logo_url}
                <a class="muted" href={result.logo_url} target="_blank" rel="noreferrer">logo.dev asset</a>
              {/if}
            </td>
            <td>{result.category} / {result.subcategory}</td>
            <td>{Math.round(result.confidence * 100)}%</td>
            <td><span class="tag">{result.status}</span></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}

<style>
  .table-wrap {
    overflow: auto;
  }

  a {
    display: inline-block;
    margin-top: 0.3rem;
  }
</style>
