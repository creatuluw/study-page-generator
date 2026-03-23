<script lang="ts">
  import { goto } from '$app/navigation';
  import UploadZone from '$lib/components/UploadZone.svelte';
  import FileList from '$lib/components/FileList.svelte';
  import GenerationButton from '$lib/components/GenerationButton.svelte';
  import Toast from '$lib/components/ui/Toast.svelte';

  interface Upload {
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    status: 'PENDING' | 'PROCESSING' | 'CONVERTED' | 'FAILED';
  }

  let uploads: Upload[] = [];
  let generating = false;
  let error: string | null = null;
  let result: { slug: string; url: string } | null = null;

  $: canGenerate = uploads.length > 0 && uploads.every(u => u.status === 'CONVERTED') && !generating;

  async function handleUpload(files: FileList) {
    error = null;
    const formData = new FormData();

    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Upload failed');
      }

      const data = await response.json();
      uploads = [...uploads, ...data.uploads];
    } catch (err) {
      error = err instanceof Error ? err.message : 'Upload failed';
    }
  }

  function removeUpload(id: string) {
    uploads = uploads.filter(u => u.id !== id);
  }

  async function handleGenerate() {
    if (!canGenerate) return;

    generating = true;
    error = null;
    result = null;

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          uploadIds: uploads.map(u => u.id),
          title: 'Study Page',
          description: 'Generated study materials'
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Generation failed');
      }

      const data = await response.json();
      result = {
        slug: data.slug,
        url: data.url
      };
    } catch (err) {
      error = err instanceof Error ? err.message : 'Generation failed';
    } finally {
      generating = false;
    }
  }

  function viewResult() {
    if (result) {
      goto(result.url);
    }
  }
</script>

<svelte:head>
  <title>Study Page Generator - Transform Documents into Interactive Study Pages</title>
  <meta name="description" content="Upload your study materials and instantly receive a personalized, interactive study page with flashcards and chapters." />
</svelte:head>

<main class="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
  <!-- Hero Section -->
  <section class="container mx-auto px-4 py-12 md:py-20">
    <div class="text-center max-w-3xl mx-auto mb-12">
      <h1 class="text-4xl md:text-5xl font-bold text-slate-900 mb-4 animate-fade-in">
        Study Page Generator
      </h1>
      <p class="text-lg md:text-xl text-slate-600 mb-6 animate-slide-up">
        Transform any document into an interactive study experience with flashcards and chapters
      </p>
      <div class="flex items-center justify-center gap-4 text-sm text-slate-500">
        <span class="flex items-center gap-2">
          <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          PDF, DOCX, XLSX, PPTX
        </span>
        <span class="flex items-center gap-2">
          <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Instant Generation
        </span>
        <span class="flex items-center gap-2">
          <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Unique URL
        </span>
      </div>
    </div>

    <!-- Upload Section -->
    <div class="max-w-2xl mx-auto">
      <div class="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 md:p-8">
        <UploadZone onupload={handleUpload} />

        {#if uploads.length > 0}
          <div class="mt-6">
            <h3 class="text-sm font-medium text-slate-700 mb-3">Uploaded Files</h3>
            <FileList {uploads} onremove={removeUpload} />
          </div>
        {/if}

        {#if uploads.length > 0}
          <div class="mt-6">
            <GenerationButton
              disabled={!canGenerate}
              loading={generating}
              onclick={handleGenerate}
            />
          </div>
        {/if}

        {#if result}
          <div class="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg animate-fade-in">
            <div class="flex items-center gap-3">
              <svg class="w-6 h-6 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div class="flex-1">
                <h4 class="font-medium text-green-800">Study Page Created!</h4>
                <p class="text-sm text-green-700">
                  Your study page is ready at: <code class="bg-green-100 px-2 py-0.5 rounded">{result.url}</code>
                </p>
              </div>
              <button
                onclick={viewResult}
                class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
              >
                View Page
              </button>
            </div>
          </div>
        {/if}

        {#if error}
          <Toast type="error" message={error} onclose={() => error = null} />
        {/if}
      </div>
    </div>
  </section>

  <!-- Features Section -->
  <section class="container mx-auto px-4 py-12 bg-white">
    <div class="max-w-5xl mx-auto">
      <h2 class="text-2xl md:text-3xl font-bold text-slate-900 text-center mb-10">
        How It Works
      </h2>
      <div class="grid md:grid-cols-3 gap-8">
        <div class="text-center">
          <div class="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <h3 class="font-semibold text-slate-900 mb-2">1. Upload</h3>
          <p class="text-slate-600 text-sm">Upload your PDF, DOCX, XLSX, or PPTX files. We support multiple files at once.</p>
        </div>
        <div class="text-center">
          <div class="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <h3 class="font-semibold text-slate-900 mb-2">2. Convert</h3>
          <p class="text-slate-600 text-sm">Your documents are automatically converted to structured markdown content.</p>
        </div>
        <div class="text-center">
          <div class="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <h3 class="font-semibold text-slate-900 mb-2">3. Study</h3>
          <p class="text-slate-600 text-sm">Get a unique URL with your interactive study page featuring flashcards and chapters.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Footer -->
  <footer class="container mx-auto px-4 py-8 text-center text-slate-500 text-sm">
    <p>Study Page Generator - Transform your documents into interactive study experiences</p>
  </footer>
</main>
