<script lang="ts">
  export interface Upload {
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    status: 'PENDING' | 'PROCESSING' | 'CONVERTED' | 'FAILED';
  }

  interface Props {
    uploads: Upload[];
    onremove: (id: string) => void;
  }

  let { uploads, onremove }: Props = $props();

  function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  function getFileIcon(mimeType: string): { icon: string; color: string } {
    if (mimeType.includes('pdf')) {
      return { icon: '📄', color: 'text-red-500 bg-red-50' };
    }
    if (mimeType.includes('word') || mimeType.includes('document')) {
      return { icon: '📝', color: 'text-blue-500 bg-blue-50' };
    }
    if (mimeType.includes('sheet') || mimeType.includes('excel')) {
      return { icon: '📊', color: 'text-green-500 bg-green-50' };
    }
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) {
      return { icon: '📽️', color: 'text-orange-500 bg-orange-50' };
    }
    if (mimeType.includes('text')) {
      return { icon: '📃', color: 'text-gray-500 bg-gray-50' };
    }
    return { icon: '📁', color: 'text-purple-500 bg-purple-50' };
  }

  function getStatusBadge(status: Upload['status']): { text: string; class: string } {
    switch (status) {
      case 'PENDING':
        return { text: 'Pending', class: 'bg-yellow-100 text-yellow-700' };
      case 'PROCESSING':
        return { text: 'Processing...', class: 'bg-blue-100 text-blue-700' };
      case 'CONVERTED':
        return { text: 'Ready', class: 'bg-green-100 text-green-700' };
      case 'FAILED':
        return { text: 'Failed', class: 'bg-red-100 text-red-700' };
      default:
        return { text: status, class: 'bg-gray-100 text-gray-700' };
    }
  }
</script>

{#if uploads.length === 0}
  <div class="text-center py-8 text-slate-500">
    <svg class="w-12 h-12 mx-auto mb-3 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
    <p>No files uploaded yet</p>
  </div>
{:else}
  <ul class="space-y-2">
    {#each uploads as upload (upload.id)}
      {@const fileIcon = getFileIcon(upload.mimeType)}
      {@const statusBadge = getStatusBadge(upload.status)}
      <li class="file-item group">
        <div class="flex items-center gap-3 flex-1 min-w-0">
          <div class="file-icon {fileIcon.color}">
            <span class="text-lg">{fileIcon.icon}</span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <p class="font-medium text-slate-900 truncate">{upload.originalName}</p>
              <span class="px-2 py-0.5 text-xs font-medium rounded-full {statusBadge.class}">
                {statusBadge.text}
              </span>
            </div>
            <p class="text-sm text-slate-500">
              {formatFileSize(upload.size)}
              {#if upload.status === 'PROCESSING'}
                <span class="inline-flex items-center gap-1 ml-2">
                  <svg class="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Converting...
                </span>
              {/if}
            </p>
          </div>
        </div>
        <button
          type="button"
          onclick={() => onremove(upload.id)}
          class="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
          aria-label="Remove file"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </li>
    {/each}
  </ul>

  <div class="mt-4 pt-4 border-t border-slate-200">
    <div class="flex justify-between text-sm text-slate-600">
      <span>Total files: {uploads.length}</span>
      <span>Total size: {formatFileSize(uploads.reduce((acc, u) => acc + u.size, 0))}</span>
    </div>
    <div class="mt-2 flex gap-2">
      {#if uploads.some(u => u.status === 'CONVERTED')}
        <span class="inline-flex items-center gap-1 text-xs text-green-600">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
          {uploads.filter(u => u.status === 'CONVERTED').length} ready
        </span>
      {/if}
      {#if uploads.some(u => u.status === 'PROCESSING')}
        <span class="inline-flex items-center gap-1 text-xs text-blue-600">
          <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {uploads.filter(u => u.status === 'PROCESSING').length} processing
        </span>
      {/if}
      {#if uploads.some(u => u.status === 'FAILED')}
        <span class="inline-flex items-center gap-1 text-xs text-red-600">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {uploads.filter(u => u.status === 'FAILED').length} failed
        </span>
      {/if}
    </div>
  </div>
{/if}
