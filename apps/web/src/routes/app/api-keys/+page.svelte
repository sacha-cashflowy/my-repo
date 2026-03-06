<script lang="ts">
  let { data, form } = $props();
</script>

<section class="grid page">
  <div>
    <p class="eyebrow">API keys</p>
    <h1>Workspace-scoped credentials</h1>
    <p class="muted">Keys are hashed at rest and shown only once at creation time.</p>
  </div>

  <section class="panel section">
    <form class="create-form" method="POST" action="?/create">
      <input class="field" name="name" placeholder="Production API key" />
      <button type="submit">Create API key</button>
    </form>

    {#if form?.createdSecret}
      <div class="panel secret">
        <p class="eyebrow">Copy now</p>
        <code>{form.createdSecret}</code>
      </div>
    {/if}

    {#if data.keys.length === 0}
      <div class="empty-state">No API keys yet.</div>
    {:else}
      <table class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Prefix</th>
            <th>Last used</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {#each data.keys as key}
            <tr>
              <td>{key.name}</td>
              <td><code>{key.key_prefix}</code></td>
              <td>{key.last_used_at ? new Date(key.last_used_at).toLocaleString() : 'Never'}</td>
              <td><span class="tag">{key.revoked_at ? 'revoked' : 'active'}</span></td>
              <td>
                {#if !key.revoked_at}
                  <form method="POST" action="?/revoke">
                    <input type="hidden" name="keyId" value={key.id} />
                    <button class="secondary" type="submit">Revoke</button>
                  </form>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </section>
</section>

<style>
  .page,
  .section {
    gap: 1rem;
  }

  .section {
    padding: 1.3rem;
  }

  .create-form {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.75rem;
    margin-bottom: 1rem;
  }

  .secret {
    padding: 1rem;
    margin-bottom: 1rem;
  }

  code {
    font-family: var(--font-mono);
    word-break: break-all;
  }

  @media (max-width: 720px) {
    .create-form {
      grid-template-columns: 1fr;
    }
  }
</style>
