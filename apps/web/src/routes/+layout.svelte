<script lang="ts">
  import '../app.css';
  let { data, children } = $props();
</script>

<svelte:head>
  <title>Transaction Finance</title>
  <meta
    name="description"
    content="Agentic transaction enrichment SaaS for merchant normalization, logo resolution, and category intelligence."
  />
</svelte:head>

{@render children()}
