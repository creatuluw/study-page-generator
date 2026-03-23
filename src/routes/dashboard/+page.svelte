<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import Card from '$lib/components/ui/Card.svelte';
  import Button from '$lib/components/ui/Button.svelte';
  import Spinner from '$lib/components/ui/Spinner.svelte';
  import Toast from '$lib/components/ui/Toast.svelte';

  interface Page {
    id: string;
    slug: string;
    title: string;
    description?: string;
    viewCount: number;
    createdAt: string;
    isActive: boolean;
  }

  let pages: Page[] = [];
  let loading = true;
  let error: string | null = null;
  let successMessage: string | null = null;

  onMount(async () => {
    await loadPages();
  });

  async function loadPages() {
    loading = true;
    error = null;

    try {
      const response = await fetch('/api/pages');

      if (!response.ok) {
        throw new Error('Failed to load pages');
      }

      const data = await response.json();
      pages = data.pages || [];
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load pages';
    } finally {
      loading = false;
    }
  }

  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    successMessage = 'Link copied to clipboard!';
    setTimeout(() => {
      successMessage = null;
    }, 3000);
  }

  function viewPage(slug: string) {
    goto(`/study/${slug}`);
  }

  async function deactivatePage(id: string) {
    try {
      const response = await fetch(`/api/pages/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to deactivate page');
      }

      pages = pages.map(p =>
        p.id === id ? { ...p, isActive: false } : p
      );

      successMessage = 'Page deactivated successfully';
      setTimeout(() => {
        successMessage = null;
      }, 3000);
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to deactivate page';
    }
  }
</script>

<svelte:head>
  <title>Dashboard - Study Page Generator</title>
  <meta name="description" content="Manage your generated study pages" />
</svelte:head>

<div class="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
  <!-- Header -->
  <header class="bg-white shadow-sm border-b border-slate-200">
    <div class="container mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <a href="/" class="flex items-center gap-2 text-slate-600 hover:text-slate-900">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span class="font-medium">Back to Home</span>
          </a>
        </div>
        <h1 class="text-xl font-bold text-slate-900">Dashboard</h1>
        <div class="flex items-center gap-3">
          <Button variant="primary" onclick={() => goto('/')}>
            Create New Page
          </Button>
        </div>
      </div>
    </div>
  </header>

  <!-- Main Content -->
  <main class="container mx-auto px-4 py-8">
    <!-- Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <Card>
        <div class="p-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <p class="text-sm text-slate-600">Total Pages</p>
              <p class="text-2xl font-bold text-slate-900">{pages.length}</p>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div class="p-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <div>
              <p class="text-sm text-slate-600">Total Views</p>
              <p class="text-2xl font-bold text-slate-900">
                {pages.reduce((sum, p) => sum + p.viewCount, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div class="p-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p class="text-sm text-slate-600">Active Pages</p>
              <p class="text-2xl font-bold text-slate-900">
                {pages.filter(p => p.isActive).length}
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>

    <!-- Pages List -->
    <Card>
      <div class="p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-bold text-slate-900">Your Study Pages</h2>
          <Button variant="secondary" size="sm" onclick={loadPages}>
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </Button>
        </div>

        {#if loading}
          <div class="flex items-center justify-center py-12">
            <Spinner size="lg" />
          </div>
        {:else if error}
          <div class="bg-red-50 border border-red-200 rounded-lg p-4">
            <p class="text-red-700">{error}</p>
          </div>
        {:else if pages.length === 0}
          <div class="text-center py-12">
            <svg class="w-16 h-16 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p class="text-slate-600 mb-4">No study pages created yet</p>
            <Button variant="primary" onclick={() => goto('/')}>
              Create Your First Page
            </Button>
          </div>
        {:else}
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b border-slate-200">
                  <th class="text-left py-3 px-4 font-semibold text-slate-700">Title</th>
                  <th class="text-left py-3 px-4 font-semibold text-slate-700">URL</th>
                  <th class="text-left py-3 px-4 font-semibold text-slate-700">Views</th>
                  <th class="text-left py-3 px-4 font-semibold text-slate-700">Created</th>
                  <th class="text-left py-3 px-4 font-semibold text-slate-700">Status</th>
                  <th class="text-right py-3 px-4 font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {#each pages as page (page.id)}
                  <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td class="py-4 px-4">
                      <div>
                        <p class="font-medium text-slate-900">{page.title}</p>
                        {#if page.description}
                          <p class="text-sm text-slate-500 truncate max-w-xs">{page.description}</p>
                        {/if}
                      </div>
                    </td>
                    <td class="py-4 px-4">
                      <div class="flex items-center gap-2">
                        <code class="text-sm bg-slate-100 px-2 py-1 rounded">
                          /study/{page.slug}
                        </code>
                        <button
                          onclick={() => copyToClipboard(`${window.location.origin}/study/${page.slug}`)}
                          class="p-1 text-slate-400 hover:text-slate-600 transition-colors"
                          title="Copy link"
                        >
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td class="py-4 px-4">
                      <span class="text-slate-700">{page.viewCount.toLocaleString()}</span>
                    </td>
                    <td class="py-4 px-4">
                      <span class="text-slate-600 text-sm">{formatDate(page.createdAt)}</span>
                    </td>
                    <td class="py-4 px-4">
                      {#if page.isActive}
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                          Active
                        </span>
                      {:else}
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                          Inactive
                        </span>
                      {/if}
                    </td>
                    <td class="py-4 px-4">
                      <div class="flex items-center justify-end gap-2">
                        <button
                          onclick={() => viewPage(page.slug)}
                          class="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          title="View page"
                        >
                          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        {#if page.isActive}
                          <button
                            onclick={() => deactivatePage(page.id)}
                            class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Deactivate page"
                          >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                          </button>
                        {/if}
                      </div>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </div>
    </Card>
  </main>

  <!-- Toast notifications -->
  {#if error}
    <Toast type="error" message={error} onclose={() => error = null} />
  {/if}
  {#if successMessage}
    <Toast type="success" message={successMessage} onclose={() => successMessage = null} />
  {/if}
</div>
