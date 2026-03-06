<script lang="ts">
  import { ArrowRight, Bot, FileSpreadsheet, ShieldCheck } from '@lucide/svelte';
  import MetricCard from '$lib/components/MetricCard.svelte';
  import PricingTable from '$lib/components/PricingTable.svelte';
  import UploadResultsTable from '$lib/components/UploadResultsTable.svelte';
  import { PLAN_DEFINITIONS } from '$lib/config/pricing';
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Textarea } from '$lib/components/ui/textarea';

  let { data, form } = $props();

  const surfaceClass = 'border-white/10 bg-white/6 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.95)] backdrop-blur';

  const features = [
    {
      icon: Bot,
      title: 'API for agents',
      body: 'Send raw transaction rows and get back normalized merchants, logos, categories, subcategories, and confidence.'
    },
    {
      icon: FileSpreadsheet,
      title: 'CSV lab for humans',
      body: 'Upload transaction exports in the workspace and compare enrichment quality before you ship production traffic.'
    },
    {
      icon: ShieldCheck,
      title: 'Built for fintech teams',
      body: 'Organizations, API keys, usage metering, Stripe billing, and invites live in the same control plane.'
    }
  ];

  const signals = [
    'Better Auth with Google and GitHub sign-in',
    'Stripe subscriptions with included volume and overage',
    'Supabase-backed history, members, and audit trails'
  ];
</script>

<main class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
  <nav class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <a href="/" class="inline-flex items-center gap-3">
      <span class="flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-primary/20 text-sm font-semibold tracking-[0.2em] text-primary">
        TF
      </span>
      <span>
        <span class="block text-sm font-semibold uppercase tracking-[0.24em] text-primary/80">Transaction Finance</span>
        <span class="block text-sm text-muted-foreground">Agentic transaction enrichment</span>
      </span>
    </a>

    <div class="flex flex-wrap gap-3">
      <Button href={data.docsUrl} target="_blank" rel="noreferrer" variant="outline" class="border-white/10 bg-white/5 hover:bg-white/10">
        Docs
      </Button>
      <Button href={data.user ? '/app' : '/login'}>
        {data.user ? 'Open app' : 'Sign in'}
      </Button>
    </div>
  </nav>

  <section class="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]">
    <Card class={`${surfaceClass} overflow-hidden`}>
      <CardHeader class="gap-6 pb-4">
        <div class="flex flex-wrap gap-3">
          <Badge variant="secondary" class="border-primary/20 bg-primary/15 text-primary">API for agents</Badge>
          <Badge variant="outline" class="border-white/10 bg-white/5 text-muted-foreground">CSV lab for humans</Badge>
        </div>

        <div class="space-y-4">
          <p class="eyebrow">Agentic transaction enrichment</p>
          <CardTitle class="max-w-4xl text-5xl tracking-[-0.08em] sm:text-6xl lg:text-7xl">
            Merchant logos and categorization for noisy transaction streams.
          </CardTitle>
          <CardDescription class="max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg">
            Send raw transaction descriptions, then get back normalized merchants, `logo.dev` assets, categories, subcategories,
            confidence, and review status. The same workspace handles API keys, billing, members, and CSV validation.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent class="space-y-6">
        <div class="flex flex-wrap gap-3">
          <Button href={data.user ? '/app' : '/login'} size="lg" class="gap-2">
            {data.user ? 'Go to workspace' : 'Start free sandbox'}
            <ArrowRight class="size-4" />
          </Button>
          <Button href={data.docsUrl} target="_blank" rel="noreferrer" size="lg" variant="outline" class="border-white/10 bg-white/5 hover:bg-white/10">
            Read API docs
          </Button>
        </div>

        <div class="flex flex-wrap gap-2">
          {#each signals as signal}
            <Badge variant="secondary" class="rounded-full border-white/10 bg-white/8 px-4 py-1.5 text-muted-foreground">
              {signal}
            </Badge>
          {/each}
        </div>

        <div class="grid gap-3 md:grid-cols-3">
          <div class="rounded-2xl border border-white/10 bg-black/10 p-4">
            <p class="eyebrow">Inputs</p>
            <p class="mt-2 text-sm leading-6 text-muted-foreground">`description` plus either `amount` or `direction`, with optional date, currency, and country.</p>
          </div>
          <div class="rounded-2xl border border-white/10 bg-black/10 p-4">
            <p class="eyebrow">Outputs</p>
            <p class="mt-2 text-sm leading-6 text-muted-foreground">`merchant_name`, `logo_url`, `category`, `subcategory`, `confidence`, and `status`.</p>
          </div>
          <div class="rounded-2xl border border-white/10 bg-black/10 p-4">
            <p class="eyebrow">Monetization</p>
            <p class="mt-2 text-sm leading-6 text-muted-foreground">Free sandbox, Stripe checkout for upgrades, and metered volume after included usage.</p>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="grid gap-4">
      <MetricCard label="Response shape" value="merchant + logo + category" detail="Echo the raw input, then add enrichment fields, confidence, and review status." />
      <MetricCard label="Testing path" value="CSV lab" detail="Anonymous landing demo for 5 rows, then authenticated workspace uploads up to 1,000 rows." />
      <MetricCard label="Primary buyer" value="Fintech teams" detail="Built for developers, data teams, ops users, and agentic transaction pipelines." />
    </div>
  </section>

  <section class="mt-6 grid gap-4 md:grid-cols-3">
    {#each features as feature}
      {@const Icon = feature.icon}
      <Card class={surfaceClass}>
        <CardHeader class="gap-4">
          <div class="flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-primary/15 text-primary">
            <Icon class="size-5" />
          </div>
          <div class="space-y-2">
            <p class="eyebrow">{feature.title}</p>
            <CardDescription class="text-sm leading-6 text-muted-foreground">{feature.body}</CardDescription>
          </div>
        </CardHeader>
      </Card>
    {/each}
  </section>

  <section class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
    <div class="space-y-4">
      <Card class={surfaceClass}>
        <CardHeader class="gap-4">
          <div class="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div class="space-y-2">
              <p class="eyebrow">Public demo</p>
              <CardTitle class="text-3xl tracking-[-0.05em]">Paste or upload up to 5 CSV rows.</CardTitle>
              <CardDescription class="max-w-2xl text-sm leading-6 text-muted-foreground">
                Anonymous demo requests are rate limited. Authenticated workspaces keep the full run history and CSV exports.
              </CardDescription>
            </div>

            {#if form?.demoRemaining !== undefined}
              <Badge variant="outline" class="w-fit border-accent/30 bg-accent/10 text-accent">
                {form.demoRemaining} anonymous requests left
              </Badge>
            {/if}
          </div>
        </CardHeader>

        <CardContent class="space-y-5">
          <form class="space-y-5" method="POST" action="?/demo" enctype="multipart/form-data">
            <div class="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(220px,0.9fr)]">
              <div class="space-y-2">
                <Label for="demo-csv">CSV text</Label>
                <Textarea
                  id="demo-csv"
                  name="csv"
                  rows={12}
                  value={form?.demoCsv ?? data.sampleCsv}
                  class="border-white/10 bg-black/10 text-sm leading-6"
                />
              </div>

              <div class="space-y-2">
                <Label for="demo-file">Or upload a file</Label>
                <Input id="demo-file" name="file" type="file" accept=".csv,text/csv" class="border-white/10 bg-black/10 file:mr-4 file:rounded-md file:border-0 file:bg-primary/15 file:px-3 file:py-2 file:text-primary" />
                <p class="text-sm leading-6 text-muted-foreground">Expected columns: `description`, plus either `amount` or `direction`.</p>
              </div>
            </div>

            <Button type="submit">Run enrichment demo</Button>
          </form>

          {#if form?.demoErrors?.length}
            <div class="rounded-2xl border border-destructive/35 bg-destructive/10 px-4 py-4 text-sm text-destructive">
              <p class="font-semibold">Demo notes</p>
              <ul class="mt-2 list-disc space-y-1 pl-5">
                {#each form.demoErrors as error}
                  <li>{error}</li>
                {/each}
              </ul>
            </div>
          {/if}
        </CardContent>
      </Card>

      <UploadResultsTable results={form?.demoResults ?? []} />
    </div>

    <Card class={surfaceClass}>
      <CardHeader class="gap-3">
        <p class="eyebrow">API contract</p>
        <CardTitle class="text-2xl tracking-[-0.04em]">One endpoint for enrichment.</CardTitle>
        <CardDescription class="text-sm leading-6 text-muted-foreground">
          Workspace API keys authenticate `POST /api/v1/enrich` and every successful row is metered against the active plan.
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <div class="rounded-2xl border border-white/10 bg-black/30 p-4">
          <pre class="overflow-x-auto text-xs leading-6 text-primary/90"><code>{`POST /api/v1/enrich
{
  "items": [
    {
      "description": "UBER *TRIP",
      "amount": -19.48,
      "currency": "USD",
      "date": "2026-03-05"
    }
  ]
}`}</code></pre>
        </div>

        <div class="grid gap-3 text-sm leading-6 text-muted-foreground">
          <div class="rounded-2xl border border-white/10 bg-black/10 p-4">
            Rules, merchant cache, `logo.dev`, and OpenAI classification run behind the same enrichment interface.
          </div>
          <div class="rounded-2xl border border-white/10 bg-black/10 p-4">
            Low-confidence rows return `needs_review` so humans or agents can branch on the output directly.
          </div>
        </div>
      </CardContent>
    </Card>
  </section>

  <section class="mt-6 space-y-4">
    <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div class="space-y-2">
        <p class="eyebrow">Pricing</p>
        <h2 class="text-3xl tracking-[-0.05em] sm:text-4xl">Free sandbox first, then metered production plans.</h2>
      </div>
      <p class="max-w-2xl text-sm leading-6 text-muted-foreground">
        Growth and Scale include self-serve Stripe checkout, billing portal access, shared quotas, and workspace-level API keys.
      </p>
    </div>

    <PricingTable plans={PLAN_DEFINITIONS} />
  </section>

  <section class="mt-6">
    <Card class={surfaceClass}>
      <CardHeader class="gap-2">
        <p class="eyebrow">How it works</p>
        <CardTitle class="text-3xl tracking-[-0.05em]">Designed for API traffic and operator review.</CardTitle>
      </CardHeader>
      <CardContent class="grid gap-4 md:grid-cols-3">
        <div class="rounded-2xl border border-white/10 bg-black/10 p-5">
          <h3 class="text-lg font-semibold tracking-[-0.03em]">What do you send?</h3>
          <p class="mt-2 text-sm leading-6 text-muted-foreground">
            Each item needs `description` and either `amount` or `direction`. Currency, date, merchant hints, and country improve accuracy.
          </p>
        </div>
        <div class="rounded-2xl border border-white/10 bg-black/10 p-5">
          <h3 class="text-lg font-semibold tracking-[-0.03em]">What comes back?</h3>
          <p class="mt-2 text-sm leading-6 text-muted-foreground">
            The API echoes your input and adds `merchant_name`, `logo_url`, `category`, `subcategory`, `confidence`, `source`, and `status`.
          </p>
        </div>
        <div class="rounded-2xl border border-white/10 bg-black/10 p-5">
          <h3 class="text-lg font-semibold tracking-[-0.03em]">Where do humans fit?</h3>
          <p class="mt-2 text-sm leading-6 text-muted-foreground">
            The workspace is for API keys, usage, billing, invites, and CSV validation before or after production rollout.
          </p>
        </div>
      </CardContent>
    </Card>
  </section>
</main>
