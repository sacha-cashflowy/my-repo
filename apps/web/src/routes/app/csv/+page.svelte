<script lang="ts">
  import UploadResultsTable from '$lib/components/UploadResultsTable.svelte';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Textarea } from '$lib/components/ui/textarea';

  let { data, form } = $props();

  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';
</script>

<section class="space-y-6">
  <div class="space-y-2">
    <p class="eyebrow">CSV lab</p>
    <h1 class="text-4xl tracking-[-0.06em] sm:text-5xl">Upload and enrich up to 1,000 rows synchronously.</h1>
    <p class="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
      Use this view to validate merchant matching before deploying agent or product integrations.
    </p>
  </div>

  <Card class={surfaceClass}>
    <CardHeader class="gap-2">
      <CardTitle class="text-2xl tracking-[-0.04em]">Run a CSV enrichment pass</CardTitle>
      <CardDescription class="text-sm leading-6 text-muted-foreground">
        Paste a sample payload or upload a CSV export. Results stay attached to the workspace history.
      </CardDescription>
    </CardHeader>

    <CardContent class="space-y-5">
      <form class="space-y-5" method="POST" action="?/upload" enctype="multipart/form-data">
        <div class="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(220px,0.9fr)]">
          <div class="space-y-2">
            <Label for="workspace-csv">CSV text</Label>
            <Textarea
              id="workspace-csv"
              name="csv"
              rows={14}
              value={form?.csv ?? data.sampleCsv}
              class="border-white/10 bg-black/10 text-sm leading-6"
            />
          </div>

          <div class="space-y-2">
            <Label for="workspace-file">Or upload a file</Label>
            <Input
              id="workspace-file"
              name="file"
              type="file"
              accept=".csv,text/csv"
              class="border-white/10 bg-black/10 file:mr-4 file:rounded-md file:border-0 file:bg-primary/15 file:px-3 file:py-2 file:text-primary"
            />
            <p class="text-sm leading-6 text-muted-foreground">
              Accepted columns: `description`, and either `amount` or `direction`, with optional currency, date, hint, and country.
            </p>
          </div>
        </div>

        <div class="flex flex-wrap gap-3">
          <Button type="submit">Enrich CSV</Button>
          {#if form?.exportCsv}
            <Button
              href={`data:text/csv;charset=utf-8,${encodeURIComponent(form.exportCsv)}`}
              download="enriched-transactions.csv"
              variant="outline"
              class="border-white/10 bg-white/5 hover:bg-white/10"
            >
              Download enriched CSV
            </Button>
          {/if}
        </div>
      </form>

      {#if form?.error}
        <div class="rounded-2xl border border-destructive/35 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {form.error}
        </div>
      {/if}

      {#if form?.parseErrors?.length}
        <div class="rounded-2xl border border-accent/25 bg-accent/10 px-4 py-4 text-sm">
          <p class="font-semibold text-accent">Parse notes</p>
          <ul class="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            {#each form.parseErrors as issue}
              <li>{issue}</li>
            {/each}
          </ul>
        </div>
      {/if}
    </CardContent>
  </Card>

  <UploadResultsTable results={form?.results ?? []} />
</section>
