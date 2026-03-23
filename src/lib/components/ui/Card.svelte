<script lang="ts">
  export let title: string | undefined = undefined;
  export let subtitle: string | undefined = undefined;
  export let hover: boolean = false;
  export let padding: 'none' | 'sm' | 'md' | 'lg' = 'md';
</script>

<div class="card {hover ? 'card-hover' : ''} card-padding-{padding}">
  {#if title || subtitle}
    <div class="card-header">
      {#if title}
        <h3 class="text-lg font-semibold text-slate-900">{title}</h3>
      {/if}
      {#if subtitle}
        <p class="text-sm text-slate-600 mt-1">{subtitle}</p>
      {/if}
    </div>
  {/if}

  <div class="card-body">
    <slot />
  </div>

  {#if $$slots.footer}
    <div class="card-footer">
      <slot name="footer" />
    </div>
  {/if}
</div>

<style>
  .card {
    background: white;
    border-radius: 0.75rem;
    border: 1px solid #f1f5f9;
    box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
    transition: box-shadow 200ms, border-color 200ms;
  }

  .card-hover:hover {
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
    border-color: #e2e8f0;
  }

  .card-header {
    padding: 1.5rem 1.5rem 0 1.5rem;
  }

  .card-body {
    padding: 1.5rem;
  }

  .card-footer {
    padding: 0 1.5rem 1.5rem 1.5rem;
  }

  .card-padding-none .card-body {
    padding: 0;
  }

  .card-padding-sm .card-body {
    padding: 0.75rem;
  }

  .card-padding-md .card-body {
    padding: 1.5rem;
  }

  .card-padding-lg .card-body {
    padding: 2rem;
  }
</style>
