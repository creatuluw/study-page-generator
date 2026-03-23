<script lang="ts">
  export let disabled: boolean = false;
  export let loading: boolean = false;
</script>

<button
  type="button"
  {disabled}
  class="w-full py-3 px-6 rounded-lg font-semibold text-white transition-all duration-200
    {disabled
      ? 'bg-gray-300 cursor-not-allowed'
      : loading
        ? 'bg-primary-400 cursor-wait'
        : 'bg-primary-600 hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
    }"
  on:click
>
  {#if loading}
    <div class="flex items-center justify-center gap-3">
      <svg
        class="animate-spin h-5 w-5 text-white"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        />
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      <span>Generating...</span>
    </div>
  {:else}
    <div class="flex items-center justify-center gap-2">
      <svg
        class="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
      <span>Generate Study Page</span>
    </div>
  {/if}
</button>

{#if disabled && !loading}
  <p class="mt-2 text-sm text-center text-gray-500">
    Upload files and wait for conversion to complete
  </p>
{/if}
