<script lang="ts">
  import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';

  export let label: string;
  export let value: string;
  export let detail = '';
</script>

<Card class="border-white/10 bg-white/6 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.9)] backdrop-blur">
  <CardHeader class="gap-3 pb-0">
    <p class="eyebrow">{label}</p>
    <CardTitle class="text-3xl font-semibold tracking-[-0.06em] sm:text-4xl">{value}</CardTitle>
  </CardHeader>
  {#if detail}
    <CardContent class="pt-0 text-sm leading-6 text-muted-foreground">{detail}</CardContent>
  {/if}
</Card>
