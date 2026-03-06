<script lang="ts">
  import MetricCard from '$lib/components/MetricCard.svelte';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import * as Table from '$lib/components/ui/table';

  let { data } = $props();

  const maxQuantity = $derived(Math.max(1, ...(data.dailySeries?.map((point) => point.quantity) ?? [1])));
  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';
</script>

<section class="space-y-6">
  <div class="space-y-2">
    <p class="eyebrow">Usage</p>
    <h1 class="text-4xl tracking-[-0.06em] sm:text-5xl">Metered transaction volume</h1>
    <p class="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
      {data.usage.period_label}. Overage begins only after included transactions are exhausted on paid plans.
    </p>
  </div>

  <section class="grid gap-4 md:grid-cols-3">
    <MetricCard label="Used" value={data.usage.used.toLocaleString()} detail="Successful enrichment rows counted this period." />
    <MetricCard label="Included" value={data.usage.included.toLocaleString()} detail="Transactions included before overage applies." />
    <MetricCard label="Overage" value={data.usage.overage.toLocaleString()} detail="Additional metered rows beyond the included quota." />
  </section>

  <Card class={surfaceClass}>
    <CardHeader class="gap-2">
      <CardTitle class="text-2xl tracking-[-0.04em]">Daily usage</CardTitle>
      <CardDescription class="text-sm leading-6 text-muted-foreground">
        Daily transaction volume aggregated from API and CSV metering events.
      </CardDescription>
    </CardHeader>

    <CardContent>
      {#if data.dailySeries.length === 0}
        <div class="empty-state">No usage events yet.</div>
      {:else}
        <div class="grid gap-3">
          {#each data.dailySeries as point}
            <div class="grid gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3 sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:items-center">
              <span class="text-sm text-muted-foreground">{point.date}</span>
              <div class="h-3 overflow-hidden rounded-full bg-white/8">
                <div class="h-full rounded-full bg-gradient-to-r from-primary via-primary to-accent" style={`width:${Math.max(8, (point.quantity / maxQuantity) * 100)}%`}></div>
              </div>
              <strong class="text-base font-semibold">{point.quantity}</strong>
            </div>
          {/each}
        </div>
      {/if}
    </CardContent>
  </Card>

  <Card class={surfaceClass}>
    <CardHeader class="gap-2">
      <CardTitle class="text-2xl tracking-[-0.04em]">Recent metering events</CardTitle>
      <CardDescription class="text-sm leading-6 text-muted-foreground">
        Each usage event records the origin and number of successfully processed rows.
      </CardDescription>
    </CardHeader>

    <CardContent>
      {#if data.usageEvents.length === 0}
        <div class="empty-state">No metering events yet.</div>
      {:else}
        <Table.Root>
          <Table.Header>
            <Table.Row class="border-white/10 hover:bg-transparent">
              <Table.Head>Created</Table.Head>
              <Table.Head>Source</Table.Head>
              <Table.Head>Quantity</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {#each data.usageEvents as event}
              <Table.Row class="border-white/10">
                <Table.Cell>{new Date(event.created_at).toLocaleString()}</Table.Cell>
                <Table.Cell class="capitalize">{event.source}</Table.Cell>
                <Table.Cell>{event.quantity}</Table.Cell>
              </Table.Row>
            {/each}
          </Table.Body>
        </Table.Root>
      {/if}
    </CardContent>
  </Card>
</section>
