<script lang="ts">
  import MetricCard from '$lib/components/MetricCard.svelte';
  import PricingTable from '$lib/components/PricingTable.svelte';
  import UploadResultsTable from '$lib/components/UploadResultsTable.svelte';
  import { PLAN_DEFINITIONS } from '$lib/config/pricing';

  let { data, form } = $props();

  const features = [
    {
      title: 'API for agents',
      body: 'Send raw transaction rows and get back normalized merchant, logo, category, subcategory, and confidence.'
    },
    {
      title: 'CSV lab for humans',
      body: 'Upload CSVs in the workspace to validate enrichment quality before wiring the product into production.'
    },
    {
      title: 'Built for fintech teams',
      body: 'Organizations, API keys, run history, Stripe billing, and team invites are in the same control plane.'
    }
  ];
</script>

<main class="landing">
  <nav class="topbar">
    <a class="brand" href="/">Transaction Finance</a>
    <div class="actions">
      <a class="button secondary" href={data.docsUrl} target="_blank" rel="noreferrer">Docs</a>
      <a class="button" href={data.user ? '/app' : '/login'}>{data.user ? 'Open app' : 'Sign in'}</a>
    </div>
  </nav>

  <section class="hero">
    <div class="panel hero-copy">
      <p class="eyebrow">Agentic transaction enrichment</p>
      <h1>Merchant logos and categorization for noisy transaction streams.</h1>
      <p class="muted intro">
        Transaction Finance is an API-first SaaS for fintech product teams. Send raw descriptions, get back normalized merchants, `logo.dev`
        assets, built-in categories, subcategories, and confidence you can route into agents or review flows.
      </p>
      <div class="hero-cta">
        <a class="button" href={data.user ? '/app' : '/login'}>{data.user ? 'Go to workspace' : 'Start free sandbox'}</a>
        <a class="button secondary" href={data.docsUrl} target="_blank" rel="noreferrer">Read API docs</a>
      </div>
      <div class="pill-row">
        <span class="pill">Better Auth + Google/GitHub OAuth</span>
        <span class="pill">Stripe subscriptions + metered usage</span>
        <span class="pill">Supabase-backed history and workspaces</span>
      </div>
    </div>

    <div class="grid hero-metrics">
      <MetricCard label="Response shape" value="merchant + logo + category" detail="Echo raw input, add enrichment fields, confidence, and status." />
      <MetricCard label="Testing path" value="CSV lab" detail="Anonymous landing demo for 5 rows, authenticated workspace limit of 1,000 rows." />
      <MetricCard label="Primary buyer" value="Fintech teams" detail="Built for developers, data teams, and agentic transaction pipelines." />
    </div>
  </section>

  <section class="grid feature-grid">
    {#each features as feature}
      <article class="panel feature-card">
        <p class="eyebrow">{feature.title}</p>
        <p>{feature.body}</p>
      </article>
    {/each}
  </section>

  <section class="panel demo-section">
    <div class="demo-header">
      <div>
        <p class="eyebrow">Public demo</p>
        <h2>Paste or upload up to 5 rows.</h2>
      </div>
      {#if form?.demoRemaining !== undefined}
        <span class="tag">{form.demoRemaining} anonymous requests left in this window</span>
      {/if}
    </div>

    <form class="demo-form" method="POST" action="?/demo" enctype="multipart/form-data">
      <div class="grid form-grid">
        <label>
          <span class="muted">CSV text</span>
          <textarea name="csv">{form?.demoCsv ?? data.sampleCsv}</textarea>
        </label>
        <label>
          <span class="muted">Or upload a file</span>
          <input class="field" type="file" name="file" accept=".csv,text/csv" />
        </label>
      </div>
      <button type="submit">Run enrichment demo</button>
    </form>

    {#if form?.demoErrors?.length}
      <div class="panel errors">
        <p class="eyebrow">Demo notes</p>
        <ul>
          {#each form.demoErrors as error}
            <li>{error}</li>
          {/each}
        </ul>
      </div>
    {/if}

    <UploadResultsTable results={form?.demoResults ?? []} />
  </section>

  <section class="pricing-section">
    <div class="section-head">
      <div>
        <p class="eyebrow">Pricing</p>
        <h2>Free sandbox first, then metered production plans.</h2>
      </div>
      <p class="muted">Growth and Scale include self-serve checkout, billing portal access, and shared workspace quotas.</p>
    </div>
    <PricingTable plans={PLAN_DEFINITIONS} />
  </section>

  <section class="panel faq">
    <p class="eyebrow">How it works</p>
    <div class="faq-grid">
      <article>
        <h3>What do you send?</h3>
        <p class="muted">Each item needs `description` and either `amount` or `direction`. Currency, date, merchant hints, and country improve accuracy.</p>
      </article>
      <article>
        <h3>What comes back?</h3>
        <p class="muted">The API echoes your input and adds `merchant_name`, `logo_url`, `category`, `subcategory`, `confidence`, `source`, and `status`.</p>
      </article>
      <article>
        <h3>Where do humans fit?</h3>
        <p class="muted">The workspace UI is for API keys, billing, usage, member invites, and CSV validation before or after rollout.</p>
      </article>
    </div>
  </section>
</main>

<style>
  .landing {
    padding: 1rem 0 3rem;
    display: grid;
    gap: 1.25rem;
  }

  .topbar,
  .hero,
  .demo-header,
  .section-head {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    align-items: flex-start;
  }

  .topbar {
    align-items: center;
    padding: 0.75rem 0;
  }

  .brand {
    font-size: 1.05rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .actions,
  .hero-cta,
  .pill-row {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.9fr);
    align-items: stretch;
  }

  .hero-copy,
  .demo-section,
  .faq {
    padding: 1.6rem;
  }

  .hero-copy h1,
  .section-head h2,
  .demo-header h2 {
    margin: 0.4rem 0 0;
    font-size: clamp(2.6rem, 6vw, 4.6rem);
    line-height: 0.96;
    letter-spacing: -0.05em;
  }

  .intro {
    max-width: 60ch;
    font-size: 1.05rem;
  }

  .hero-metrics {
    grid-template-columns: 1fr;
  }

  .feature-grid {
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  }

  .feature-card {
    padding: 1.3rem;
  }

  .feature-card p:last-child {
    margin: 0;
  }

  .demo-form {
    display: grid;
    gap: 1rem;
    margin: 1rem 0;
  }

  .form-grid {
    grid-template-columns: 1.4fr 0.6fr;
    align-items: start;
  }

  .errors {
    margin-bottom: 1rem;
    padding: 1rem 1.1rem;
  }

  .faq-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1rem;
  }

  .faq-grid h3 {
    margin-bottom: 0.4rem;
  }

  @media (max-width: 900px) {
    .hero,
    .form-grid {
      grid-template-columns: 1fr;
    }

    .topbar,
    .demo-header,
    .section-head {
      flex-direction: column;
    }
  }
</style>
