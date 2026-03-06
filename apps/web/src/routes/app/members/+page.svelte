<script lang="ts">
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Select, SelectContent, SelectItem, SelectTrigger } from '$lib/components/ui/select';
  import * as Table from '$lib/components/ui/table';

  let { data, form } = $props();

  let role = $state<'member' | 'admin'>('member');

  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';
</script>

<section class="space-y-6">
  <div class="space-y-2">
    <p class="eyebrow">Members</p>
    <h1 class="text-4xl tracking-[-0.06em] sm:text-5xl">Invite your team</h1>
    <p class="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
      Invited emails become active members the first time they authenticate with Better Auth.
    </p>
  </div>

  <Card class={surfaceClass}>
    <CardHeader class="gap-2">
      <CardTitle class="text-2xl tracking-[-0.04em]">Invite a member</CardTitle>
      <CardDescription class="text-sm leading-6 text-muted-foreground">
        Workspace roles are kept intentionally narrow: members use the app, admins can manage billing and team settings.
      </CardDescription>
    </CardHeader>

    <CardContent class="space-y-5">
      <form class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_180px_auto]" method="POST" action="?/invite">
        <div class="space-y-2">
          <Label for="invite-email">Email</Label>
          <Input
            id="invite-email"
            name="email"
            type="email"
            placeholder="teammate@company.com"
            class="border-white/10 bg-black/10"
          />
        </div>

        <div class="space-y-2">
          <Label for="invite-role-trigger">Role</Label>
          <Select type="single" name="role" bind:value={role} items={[{ value: 'member', label: 'Member' }, { value: 'admin', label: 'Admin' }]}>
            <SelectTrigger id="invite-role-trigger" class="w-full border-white/10 bg-black/10">
              {role === 'admin' ? 'Admin' : 'Member'}
            </SelectTrigger>
            <SelectContent class="border-white/10 bg-popover/95 backdrop-blur">
              <SelectItem value="member" label="Member" />
              <SelectItem value="admin" label="Admin" />
            </SelectContent>
          </Select>
        </div>

        <div class="lg:self-end">
          <Button type="submit">Invite member</Button>
        </div>
      </form>

      {#if form?.error}
        <div class="rounded-2xl border border-destructive/35 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {form.error}
        </div>
      {:else if form?.invited}
        <div class="rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm text-primary">
          Invitation saved. The user will join the workspace on first sign-in.
        </div>
      {/if}
    </CardContent>
  </Card>

  <Card class={surfaceClass}>
    <CardHeader class="gap-2">
      <CardTitle class="text-2xl tracking-[-0.04em]">Workspace members</CardTitle>
      <CardDescription class="text-sm leading-6 text-muted-foreground">
        Pending invites and active members are listed together for auditability.
      </CardDescription>
    </CardHeader>

    <CardContent>
      {#if data.members.length === 0}
        <div class="empty-state">No members yet.</div>
      {:else}
        <Table.Root>
          <Table.Header>
            <Table.Row class="border-white/10 hover:bg-transparent">
              <Table.Head>Email / User</Table.Head>
              <Table.Head>Role</Table.Head>
              <Table.Head>Status</Table.Head>
              <Table.Head>Created</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {#each data.members as member}
              <Table.Row class="border-white/10">
                <Table.Cell>{member.invited_email ?? member.user_id}</Table.Cell>
                <Table.Cell class="capitalize">{member.role}</Table.Cell>
                <Table.Cell>
                  <Badge
                    variant={member.status === 'active' ? 'secondary' : 'outline'}
                    class={member.status === 'active' ? 'border-primary/20 bg-primary/15 text-primary' : 'border-accent/30 bg-accent/10 text-accent'}
                  >
                    {member.status}
                  </Badge>
                </Table.Cell>
                <Table.Cell>{new Date(member.created_at).toLocaleString()}</Table.Cell>
              </Table.Row>
            {/each}
          </Table.Body>
        </Table.Root>
      {/if}
    </CardContent>
  </Card>
</section>
