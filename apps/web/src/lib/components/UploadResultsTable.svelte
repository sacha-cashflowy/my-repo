<script lang="ts">
  import { Badge } from '$lib/components/ui/badge';
  import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
  import * as Table from '$lib/components/ui/table';
  import type { EnrichmentResult } from '$lib/types/enrichment';

  export let results: EnrichmentResult[] = [];
</script>

{#if results.length === 0}
  <div class="empty-state">No enriched rows yet.</div>
{:else}
  <Card class="overflow-hidden border-white/10 bg-white/6 shadow-[0_24px_80px_-48px_rgba(15,23,42,0.95)] backdrop-blur">
    <CardHeader class="pb-2">
      <CardTitle class="text-lg tracking-[-0.03em]">Preview results</CardTitle>
    </CardHeader>
    <CardContent class="px-0">
      <div class="overflow-x-auto">
        <Table.Root>
          <Table.Header>
            <Table.Row class="border-white/10 hover:bg-transparent">
              <Table.Head>Description</Table.Head>
              <Table.Head>Merchant</Table.Head>
              <Table.Head>Category</Table.Head>
              <Table.Head>Confidence</Table.Head>
              <Table.Head>Status</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
        {#each results as result}
            <Table.Row class="border-white/10">
              <Table.Cell class="min-w-[220px] align-top font-medium">{result.input.description}</Table.Cell>
              <Table.Cell class="align-top">
              <div>{result.merchant_name ?? 'Unknown merchant'}</div>
              {#if result.logo_url}
                  <a class="mt-1 inline-flex text-xs text-primary hover:text-primary/80" href={result.logo_url} target="_blank" rel="noreferrer">
                    logo.dev asset
                  </a>
              {/if}
              </Table.Cell>
              <Table.Cell class="align-top text-muted-foreground">{result.category} / {result.subcategory}</Table.Cell>
              <Table.Cell class="align-top">{Math.round(result.confidence * 100)}%</Table.Cell>
              <Table.Cell class="align-top">
                <Badge variant={result.status === 'ok' ? 'secondary' : 'outline'} class={result.status === 'ok' ? 'border-primary/20 bg-primary/15 text-primary' : 'border-accent/30 bg-accent/10 text-accent'}>
                  {result.status}
                </Badge>
              </Table.Cell>
            </Table.Row>
        {/each}
          </Table.Body>
        </Table.Root>
      </div>
    </CardContent>
  </Card>
{/if}
