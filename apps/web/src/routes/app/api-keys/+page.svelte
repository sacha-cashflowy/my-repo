<script lang="ts">
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import * as Table from '$lib/components/ui/table';

  let { data, form } = $props();

  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';
</script>

<section class="space-y-6">
  <div class="space-y-2">
    <p class="eyebrow">API keys</p>
    <h1 class="text-4xl tracking-[-0.06em] sm:text-5xl">Workspace-scoped credentials</h1>
    <p class="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
      Keys are hashed at rest and shown only once at creation time.
    </p>
  </div>

  <Card class={surfaceClass}>
    <CardHeader class="gap-2">
      <CardTitle class="text-2xl tracking-[-0.04em]">Create an API key</CardTitle>
      <CardDescription class="text-sm leading-6 text-muted-foreground">
        Use separate keys for staging, production, and internal agent workloads.
      </CardDescription>
    </CardHeader>

    <CardContent class="space-y-5">
      <form class="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]" method="POST" action="?/create">
        <div class="space-y-2">
          <Label for="api-key-name">Key name</Label>
          <Input
            id="api-key-name"
            name="name"
            placeholder="Production API key"
            class="border-white/10 bg-black/10"
          />
        </div>

        <div class="md:self-end">
          <Button type="submit">Create API key</Button>
        </div>
      </form>

      {#if form?.error}
        <div class="rounded-2xl border border-destructive/35 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {form.error}
        </div>
      {/if}

      {#if form?.createdSecret}
        <div class="rounded-2xl border border-primary/25 bg-primary/10 px-4 py-4">
          <p class="eyebrow">Copy now</p>
          <p class="mt-2 text-sm leading-6 text-muted-foreground">This secret is only displayed once.</p>
          <code class="mt-3 block break-all rounded-xl border border-white/10 bg-black/30 px-3 py-3 font-mono text-sm text-primary">
            {form.createdSecret}
          </code>
        </div>
      {/if}
    </CardContent>
  </Card>

  <Card class={surfaceClass}>
    <CardHeader class="gap-2">
      <CardTitle class="text-2xl tracking-[-0.04em]">Existing keys</CardTitle>
      <CardDescription class="text-sm leading-6 text-muted-foreground">
        Revoke credentials immediately if they are no longer required.
      </CardDescription>
    </CardHeader>

    <CardContent>
      {#if data.keys.length === 0}
        <div class="empty-state">No API keys yet.</div>
      {:else}
        <Table.Root>
          <Table.Header>
            <Table.Row class="border-white/10 hover:bg-transparent">
              <Table.Head>Name</Table.Head>
              <Table.Head>Prefix</Table.Head>
              <Table.Head>Last used</Table.Head>
              <Table.Head>Status</Table.Head>
              <Table.Head class="text-right">Action</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {#each data.keys as key}
              <Table.Row class="border-white/10">
                <Table.Cell class="font-medium">{key.name}</Table.Cell>
                <Table.Cell><code class="font-mono text-sm text-primary">{key.key_prefix}</code></Table.Cell>
                <Table.Cell>{key.last_used_at ? new Date(key.last_used_at).toLocaleString() : 'Never'}</Table.Cell>
                <Table.Cell>
                  <Badge
                    variant={key.revoked_at ? 'outline' : 'secondary'}
                    class={key.revoked_at ? 'border-destructive/30 bg-destructive/10 text-destructive' : 'border-primary/20 bg-primary/15 text-primary'}
                  >
                    {key.revoked_at ? 'revoked' : 'active'}
                  </Badge>
                </Table.Cell>
                <Table.Cell class="text-right">
                  {#if !key.revoked_at}
                    <form method="POST" action="?/revoke" class="inline-flex">
                      <input type="hidden" name="keyId" value={key.id} />
                      <Button type="submit" variant="outline" class="border-white/10 bg-white/5 hover:bg-white/10">
                        Revoke
                      </Button>
                    </form>
                  {/if}
                </Table.Cell>
              </Table.Row>
            {/each}
          </Table.Body>
        </Table.Root>
      {/if}
    </CardContent>
  </Card>
</section>
