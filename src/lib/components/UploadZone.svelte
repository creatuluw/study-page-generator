<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let maxFiles: number = 10;
  export let maxSize: number = 50 * 1024 * 1024; // 50MB
  export let acceptedTypes: string[] = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/markdown'
  ];

  const dispatch = createEventDispatcher<{
    upload: FileList;
  }>();

  let isDragging = false;
  let inputElement: HTMLInputElement | undefined;
  let error: string | null = null;

  const acceptedExtensions = {
    'application/pdf': '.pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
    'text/plain': '.txt',
    'text/markdown': '.md'
  };

  function getAcceptString(): string {
    return Object.values(acceptedExtensions).join(',');
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    isDragging = true;
  }

  function handleDragLeave(event: DragEvent) {
    event.preventDefault();
    isDragging = false;
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    isDragging = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
  }

  function handleFileSelect(event: Event) {
    const target = event.target as HTMLInputElement;
    const files = target.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
  }

  function processFiles(files: FileList) {
    error = null;

    // Check file count
    if (files.length > maxFiles) {
      error = `Maximum ${maxFiles} files allowed`;
      return;
    }

    // Validate files
    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Check file size
      if (file.size > maxSize) {
        error = `File "${file.name}" exceeds maximum size of ${formatSize(maxSize)}`;
        return;
      }

      // Check file type
      if (!acceptedTypes.includes(file.type) && !isFileTypeAllowed(file)) {
        error = `File type "${file.type || 'unknown'}" is not supported`;
        return;
      }
    }

    dispatch('upload', files);
  }

  function isFileTypeAllowed(file: File): boolean {
    // Check by extension if MIME type is not recognized
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    return Object.values(acceptedExtensions).includes(ext);
  }

  function formatSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  function openFileDialog() {
    inputElement?.click();
  }
</script>

<div
  class="upload-zone {isDragging ? 'upload-zone-active' : ''}"
  on:dragover={handleDragOver}
  on:dragleave={handleDragLeave}
  on:drop={handleDrop}
  role="button"
  tabindex="0"
  on:keydown={(e) => e.key === 'Enter' && openFileDialog()}
  on:click={openFileDialog}
>
  <input
    type="file"
    bind:this={inputElement}
    accept={getAcceptString()}
    multiple
    class="hidden"
    on:change={handleFileSelect}
  />

  <div class="flex flex-col items-center gap-4">
    <!-- Upload Icon -->
    <div class="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
      <svg class="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
    </div>

    <!-- Text -->
    <div class="text-center">
      <p class="text-slate-700 font-medium mb-1">
        Drop files here or click to browse
      </p>
      <p class="text-slate-500 text-sm">
        Supports PDF, DOCX, XLSX, PPTX, TXT, and MD files
      </p>
      <p class="text-slate-400 text-xs mt-1">
        Max {formatSize(maxSize)} per file, up to {maxFiles} files
      </p>
    </div>

    <!-- Error Message -->
    {#if error}
      <div class="mt-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
        <svg class="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="text-red-700 text-sm">{error}</span>
      </div>
    {/if}
  </div>
</div>

<style>
  .upload-zone {
    border: 2px dashed #cbd5e1;
    border-radius: 0.75rem;
    padding: 2rem;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 200px;
  }

  .upload-zone:hover {
    border-color: #3b82f6;
    background-color: rgba(59, 130, 246, 0.05);
  }

  .upload-zone-active {
    border-color: #3b82f6;
    background-color: rgba(59, 130, 246, 0.1);
    transform: scale(1.01);
  }

  .upload-zone:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
</style>
