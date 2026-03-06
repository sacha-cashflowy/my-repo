<script lang="ts">
  import MetricCard from '$lib/components/MetricCard.svelte';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import * as Table from '$lib/components/ui/table';

  let { data } = $props();

  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';
</script>

<section class="space-y-6">
  <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
    <div class="space-y-2">
      <p class="eyebrow">Overview</p>
      <h1 class="text-4xl tracking-[-0.06em] sm:text-5xl">{data.workspace.name}</h1>
      <p class="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
        API-first workspace for enrichment, billing, members, and CSV validation.
      </p>
    </div>

    <Button href={data.docsUrl} target="_blank" rel="noreferrer" variant="outline" class="border-white/10 bg-white/5 hover:bg-white/10">
      Open docs
    </Button>
  </div>

  <section class="grid gap-4 md:grid-cols-3">
    <MetricCard label="Current plan" value={data.subscription?.plan ?? 'sandbox'} detail={data.usage.period_label} />
    <MetricCard
      label="Usage"
      value={`${data.usage.used.toLocaleString()} / ${data.usage.included.toLocaleString()}`}
      detail={data.usage.overage > 0 ? `${data.usage.overage.toLocaleString()} transactions in overage` : 'No overage yet'}
    />
    <MetricCard label="Active API keys" value={String(data.apiKeyCount)} detail="Shared at the workspace level." />
  </section>

  <Card class={surfaceClass}>
    <CardHeader class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div class="space-y-2">
        <p class="eyebrow">Recent runs</p>
        <CardTitle class="text-2xl tracking-[-0.04em]">Latest ingestion history</CardTitle>
        <CardDescription class="text-sm leading-6 text-muted-foreground">
          API and CSV runs are persisted with row counts, status, and downstream enrichment history.
        </CardDescription>
      </div>

      <Button href="/app/runs" variant="outline" class="border-white/10 bg-white/5 hover:bg-white/10">
        See all runs
      </Button>
    </CardHeader>

    <CardContent>
      {#if data.recentRuns.length === 0}
        <div class="empty-state">No enrichment runs yet. Start with a CSV upload or an API call.</div>
      {:else}
        <Table.Root>
          <Table.Header>
            <Table.Row class="border-white/10 hover:bg-transparent">
              <Table.Head>Created</Table.Head>
              <Table.Head>Source</Table.Head>
              <Table.Head>Input rows</Table.Head>
              <Table.Head>Success</Table.Head>
              <Table.Head>Status</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {#each data.recentRuns as run}
              <Table.Row class="border-white/10">
                <Table.Cell>{new Date(run.created_at).toLocaleString()}</Table.Cell>
                <Table.Cell class="capitalize">{run.source}</Table.Cell>
                <Table.Cell>{run.input_count}</Table.Cell>
                <Table.Cell>{run.success_count}</Table.Cell>
                <Table.Cell>
                  <Badge variant="outline" class="border-primary/20 bg-primary/15 text-primary">{run.status}</Badge>
                </Table.Cell>
              </Table.Row>
            {/each}
          </Table.Body>
        </Table.Root>
      {/if}
    </CardContent>
  </Card>
</section>
