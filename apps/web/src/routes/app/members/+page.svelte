<script lang="ts">
  let { data, form } = $props();
</script>

<section class="grid page">
  <div>
    <p class="eyebrow">Members</p>
    <h1>Invite your team</h1>
    <p class="muted">Invited emails become active members the first time they authenticate with Better Auth.</p>
  </div>

  <section class="panel section">
    <form class="invite-form" method="POST" action="?/invite">
      <input class="field" name="email" type="email" placeholder="teammate@company.com" />
      <select name="role">
        <option value="member">Member</option>
        <option value="admin">Admin</option>
      </select>
      <button type="submit">Invite member</button>
    </form>
    {#if form?.error}
      <p class="error">{form.error}</p>
    {/if}
  </section>

  <section class="panel section">
    {#if data.members.length === 0}
      <div class="empty-state">No members yet.</div>
    {:else}
      <table class="table">
        <thead>
          <tr>
            <th>Email / User</th>
            <th>Role</th>
            <th>Status</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          {#each data.members as member}
            <tr>
              <td>{member.invited_email ?? member.user_id}</td>
              <td>{member.role}</td>
              <td><span class="tag">{member.status}</span></td>
              <td>{new Date(member.created_at).toLocaleString()}</td>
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

  .invite-form {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 180px auto;
    gap: 0.75rem;
  }

  .error {
    color: var(--danger);
  }

  @media (max-width: 820px) {
    .invite-form {
      grid-template-columns: 1fr;
    }
  }
</style>
