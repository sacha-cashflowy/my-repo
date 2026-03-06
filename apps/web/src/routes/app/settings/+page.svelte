<script lang="ts">
  let { data, form } = $props();
</script>

<section class="grid page">
  <div>
    <p class="eyebrow">Settings</p>
    <h1>Workspace configuration</h1>
    <p class="muted">Keep the org label clean for billing, onboarding, and audit history.</p>
  </div>

  <section class="panel section">
    <form class="grid" method="POST" action="?/rename">
      <label>
        <span class="muted">Workspace name</span>
        <input class="field" name="name" value={data.workspace.name} />
      </label>
      <button type="submit">Save name</button>
    </form>

    {#if form?.error}
      <p class="error">{form.error}</p>
    {:else if form?.renamed}
      <p class="success">Workspace name updated.</p>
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

  .error {
    color: var(--danger);
  }

  .success {
    color: var(--brand);
  }
</style>
