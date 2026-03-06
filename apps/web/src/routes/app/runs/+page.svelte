<script lang="ts">
  import { Badge } from '$lib/components/ui/badge';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import * as Table from '$lib/components/ui/table';

  let { data } = $props();

  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';
</script>

<section class="space-y-6">
  <div class="space-y-2">
    <p class="eyebrow">Runs</p>
    <h1 class="text-4xl tracking-[-0.06em] sm:text-5xl">Execution history</h1>
    <p class="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
      Every API and CSV run stores counts, status, and enriched row history.
    </p>
  </div>

  <Card class={surfaceClass}>
    <CardHeader class="gap-2">
      <CardTitle class="text-2xl tracking-[-0.04em]">Runs</CardTitle>
      <CardDescription class="text-sm leading-6 text-muted-foreground">
        Each run records ingestion source, input volume, successful rows, and failures.
      </CardDescription>
    </CardHeader>

    <CardContent>
      {#if data.runs.length === 0}
        <div class="empty-state">No runs yet.</div>
      {:else}
        <Table.Root>
          <Table.Header>
            <Table.Row class="border-white/10 hover:bg-transparent">
              <Table.Head>Created</Table.Head>
              <Table.Head>Source</Table.Head>
              <Table.Head>Rows</Table.Head>
              <Table.Head>Success</Table.Head>
              <Table.Head>Failures</Table.Head>
              <Table.Head>Status</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {#each data.runs as run}
              <Table.Row class="border-white/10">
                <Table.Cell>{new Date(run.created_at).toLocaleString()}</Table.Cell>
                <Table.Cell class="capitalize">{run.source}</Table.Cell>
                <Table.Cell>{run.input_count}</Table.Cell>
                <Table.Cell>{run.success_count}</Table.Cell>
                <Table.Cell>{run.failure_count}</Table.Cell>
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

  <Card class={surfaceClass}>
    <CardHeader class="gap-2">
      <CardTitle class="text-2xl tracking-[-0.04em]">Recent items</CardTitle>
      <CardDescription class="text-sm leading-6 text-muted-foreground">
        Sample of the latest enriched rows stored for operator review and debugging.
      </CardDescription>
    </CardHeader>

    <CardContent>
      {#if data.recentItems.length === 0}
        <div class="empty-state">No enriched rows stored yet.</div>
      {:else}
        <Table.Root>
          <Table.Header>
            <Table.Row class="border-white/10 hover:bg-transparent">
              <Table.Head>Created</Table.Head>
              <Table.Head>Merchant</Table.Head>
              <Table.Head>Category</Table.Head>
              <Table.Head>Confidence</Table.Head>
              <Table.Head>Status</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {#each data.recentItems as item}
              <Table.Row class="border-white/10">
                <Table.Cell>{new Date(item.created_at).toLocaleString()}</Table.Cell>
                <Table.Cell>{item.merchant_name ?? 'Unknown merchant'}</Table.Cell>
                <Table.Cell class="text-muted-foreground">{item.category} / {item.subcategory}</Table.Cell>
                <Table.Cell>{Math.round(item.confidence * 100)}%</Table.Cell>
                <Table.Cell>
                  <Badge
                    variant={item.status === 'ok' ? 'secondary' : 'outline'}
                    class={item.status === 'ok' ? 'border-primary/20 bg-primary/15 text-primary' : 'border-accent/30 bg-accent/10 text-accent'}
                  >
                    {item.status}
                  </Badge>
                </Table.Cell>
              </Table.Row>
            {/each}
          </Table.Body>
        </Table.Root>
      {/if}
    </CardContent>
  </Card>
</section>
