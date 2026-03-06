<script lang="ts">
  import { page } from '$app/state';
  import AppShell from '$lib/components/AppShell.svelte';

  let { data, children } = $props();
</script>

<main>
  <AppShell organization={data.workspace} pathname={page.url.pathname}>
    {@render children()}
  </AppShell>
</main>
