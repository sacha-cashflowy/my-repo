<script lang="ts">
  export let label: string;
  export let value: string;
  export let detail = '';
</script>

<article class="panel metric-card">
  <p class="eyebrow">{label}</p>
  <strong>{value}</strong>
  {#if detail}
    <p class="muted">{detail}</p>
  {/if}
</article>

<style>
  .metric-card {
    padding: 1.4rem;
    min-height: 8rem;
  }

  strong {
    display: block;
    margin-top: 0.5rem;
    font-size: clamp(2rem, 4vw, 2.8rem);
    letter-spacing: -0.04em;
  }

  p {
    margin: 0;
  }
</style>
