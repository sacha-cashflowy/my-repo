<script lang="ts">
  import { goto } from '$app/navigation';
  import { authClient } from '$lib/auth-client';

  export let organization: { name: string; slug: string };
  export let pathname = '/app';
  let signingOut = false;

  const navItems = [
    { href: '/app', label: 'Overview' },
    { href: '/app/api-keys', label: 'API keys' },
    { href: '/app/csv', label: 'CSV lab' },
    { href: '/app/runs', label: 'Runs' },
    { href: '/app/usage', label: 'Usage' },
    { href: '/app/billing', label: 'Billing' },
    { href: '/app/members', label: 'Members' },
    { href: '/app/settings', label: 'Settings' }
  ];

  async function signOut() {
    signingOut = true;
    await authClient.signOut({
      fetchOptions: {
        onSuccess: async () => {
          await goto('/login');
        }
      }
    });
    signingOut = false;
  }
</script>

<div class="shell">
  <aside class="panel sidebar">
    <div>
      <p class="eyebrow">Workspace</p>
      <h2>{organization.name}</h2>
      <p class="muted">{organization.slug}</p>
    </div>
    <nav>
      {#each navItems as item}
        <a class:active={pathname === item.href} href={item.href}>{item.label}</a>
      {/each}
    </nav>
    <button class="secondary" type="button" onclick={signOut}>{signingOut ? 'Signing out...' : 'Sign out'}</button>
  </aside>
  <div class="content">
    <slot />
  </div>
</div>

<style>
  .shell {
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 1rem;
    padding: 1rem 0 2rem;
  }

  .sidebar {
    padding: 1.2rem;
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
    position: sticky;
    top: 1rem;
    height: fit-content;
  }

  .content {
    min-width: 0;
  }

  h2,
  p {
    margin: 0;
  }

  nav {
    display: grid;
    gap: 0.3rem;
  }

  nav a {
    border-radius: 16px;
    padding: 0.8rem 0.9rem;
    color: var(--muted);
    transition: background 0.18s ease;
  }

  nav a.active,
  nav a:hover {
    background: rgba(110, 231, 200, 0.12);
    color: var(--text);
  }

  @media (max-width: 960px) {
    .shell {
      grid-template-columns: 1fr;
    }

    .sidebar {
      position: static;
    }
  }
</style>
