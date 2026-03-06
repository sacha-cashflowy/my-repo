<script lang="ts">
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';

  let { data, form } = $props();

  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';
</script>

<section class="space-y-6">
  <div class="space-y-2">
    <p class="eyebrow">Settings</p>
    <h1 class="text-4xl tracking-[-0.06em] sm:text-5xl">Workspace configuration</h1>
    <p class="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
      Keep the org label clean for billing, onboarding, and audit history.
    </p>
  </div>

  <Card class={surfaceClass}>
    <CardHeader class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div class="space-y-2">
        <CardTitle class="text-2xl tracking-[-0.04em]">Workspace metadata</CardTitle>
        <CardDescription class="text-sm leading-6 text-muted-foreground">
          Update the display name used across billing, invites, and audit events.
        </CardDescription>
      </div>

      <Badge variant="outline" class="border-white/10 bg-white/5 text-muted-foreground">
        {data.workspace.slug}
      </Badge>
    </CardHeader>

    <CardContent class="space-y-5">
      <form class="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]" method="POST" action="?/rename">
        <div class="space-y-2">
          <Label for="workspace-name">Workspace name</Label>
          <Input
            id="workspace-name"
            name="name"
            value={data.workspace.name}
            class="border-white/10 bg-black/10"
          />
        </div>

        <div class="md:self-end">
          <Button type="submit">Save name</Button>
        </div>
      </form>

      {#if form?.error}
        <div class="rounded-2xl border border-destructive/35 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {form.error}
        </div>
      {:else if form?.renamed}
        <div class="rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm text-primary">
          Workspace name updated.
        </div>
      {/if}
    </CardContent>
  </Card>
</section>
