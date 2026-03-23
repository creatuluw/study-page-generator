<script lang="ts">
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import type { PageData } from './$types';

  export let data: PageData;

  // Reactive state
  let activeTab: 'chapters' | 'flashcards' | 'objectives' = 'chapters';
  let currentFlashcardIndex = 0;
  let showAnswer = false;
  let copied = false;

  // Derived values
  $: pageData = data.page;
  $: hasChapters = pageData?.content?.chapters?.length > 0;
  $: hasFlashcards = pageData?.content?.flashcards?.length > 0;
  $: hasObjectives = pageData?.content?.learningObjectives?.length > 0;
  $: currentFlashcard = pageData?.content?.flashcards?.[currentFlashcardIndex];

  // Functions
  function flipCard() {
    showAnswer = !showAnswer;
  }

  function nextCard() {
    if (pageData?.content?.flashcards) {
      currentFlashcardIndex = (currentFlashcardIndex + 1) % pageData.content.flashcards.length;
      showAnswer = false;
    }
  }

  function prevCard() {
    if (pageData?.content?.flashcards) {
      currentFlashcardIndex = currentFlashcardIndex === 0
        ? pageData.content.flashcards.length - 1
        : currentFlashcardIndex - 1;
      showAnswer = false;
    }
  }

  function shuffleCards() {
    if (pageData?.content?.flashcards) {
      currentFlashcardIndex = Math.floor(Math.random() * pageData.content.flashcards.length);
      showAnswer = false;
    }
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      copied = true;
      setTimeout(() => {
        copied = false;
      }, 2000);
    } catch (err) {
      console.error('Failed to copy URL:', err);
    }
  }

  function formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
</script>

<svelte:head>
  <title>{pageData?.title || 'Study Page'} - Study Page Generator</title>
  <meta name="description" content={pageData?.description || 'Interactive study materials'} />
  {#if pageData?.content?.siteConfig?.pageTitle}
    <meta property="og:title" content={pageData.content.siteConfig.pageTitle} />
  {/if}
</svelte:head>

{#if !pageData}
  <!-- Not Found State -->
  <div class="not-found">
    <div class="not-found-content">
      <svg class="not-found-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <h1 class="not-found-title">Page Not Found</h1>
      <p class="not-found-message">
        The study page you're looking for doesn't exist or has been removed.
      </p>
      <button
        class="btn-primary"
        onclick={() => goto('/')}
      >
        Create a New Study Page
      </button>
    </div>
  </div>
{:else if !pageData.isActive}
  <!-- Inactive State -->
  <div class="not-found">
    <div class="not-found-content">
      <svg class="not-found-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
      <h1 class="not-found-title">Page Unavailable</h1>
      <p class="not-found-message">
        This study page has been deactivated.
      </p>
      <button
        class="btn-primary"
        onclick={() => goto('/')}
      >
        Create a New Study Page
      </button>
    </div>
  </div>
{:else}
  <!-- Main Content -->
  <div class="study-page">
    <!-- Navigation -->
    <nav class="nav">
      <div class="nav-container">
        <a href="/" class="nav-logo">
          <svg class="nav-logo-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <span>Study Page Generator</span>
        </a>
        <div class="nav-actions">
          <button
            class="btn-icon"
            onclick={copyUrl}
            title="Copy link"
          >
            {#if copied}
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            {:else}
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
            {/if}
          </button>
          <a href="/" class="btn-secondary">
            Create New
          </a>
        </div>
      </div>
    </nav>

    <!-- Hero Section -->
    <header class="hero">
      <div class="hero-container">
        {#if pageData.content?.siteConfig?.hero?.tag}
          <span class="hero-tag">{pageData.content.siteConfig.hero.tag}</span>
        {/if}
        <h1 class="hero-title">{pageData.title}</h1>
        {#if pageData.description}
          <p class="hero-description">{pageData.description}</p>
        {/if}
        <div class="hero-meta">
          <span class="hero-meta-item">
            <svg class="hero-meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {pageData.viewCount} views
          </span>
          <span class="hero-meta-item">
            <svg class="hero-meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {formatDate(pageData.createdAt)}
          </span>
          {#if hasChapters}
            <span class="hero-meta-item">
              <svg class="hero-meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              {pageData.content.chapters.length} chapters
            </span>
          {/if}
          {#if hasFlashcards}
            <span class="hero-meta-item">
              <svg class="hero-meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              {pageData.content.flashcards.length} flashcards
            </span>
          {/if}
        </div>
      </div>
    </header>

    <!-- Tab Navigation -->
    <div class="tabs-container">
      <div class="tabs">
        <button
          class="tab-btn"
          class:active={activeTab === 'chapters'}
          onclick={() => activeTab = 'chapters'}
          disabled={!hasChapters}
        >
          <svg class="tab-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          Chapters
        </button>
        <button
          class="tab-btn"
          class:active={activeTab === 'flashcards'}
          onclick={() => activeTab = 'flashcards'}
          disabled={!hasFlashcards}
        >
          <svg class="tab-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Flashcards
        </button>
        {#if hasObjectives}
          <button
            class="tab-btn"
            class:active={activeTab === 'objectives'}
            onclick={() => activeTab = 'objectives'}
          >
            <svg class="tab-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            Objectives
          </button>
        {/if}
      </div>
    </div>

    <!-- Content Area -->
    <main class="content">
      <!-- Chapters Tab -->
      {#if activeTab === 'chapters'}
        <div class="chapters-section">
          {#if pageData.content.chapters && pageData.content.chapters.length > 0}
            <div class="chapters-list">
              {#each pageData.content.chapters as chapter, index (chapter.id)}
                <article class="chapter-card" id="chapter-{index + 1}">
                  <div class="chapter-header">
                    <span class="chapter-number">Chapter {index + 1}</span>
                    <h2 class="chapter-title">{chapter.title}</h2>
                    {#if chapter.subtitle}
                      <p class="chapter-subtitle">{chapter.subtitle}</p>
                    {/if}
                  </div>
                  <div class="chapter-content">
                    {@html chapter.content}
                  </div>
                </article>
              {/each}
            </div>
          {:else}
            <div class="empty-state">
              <svg class="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <h3 class="empty-title">No chapters available</h3>
              <p class="empty-text">This study page doesn't have any chapter content yet.</p>
            </div>
          {/if}
        </div>
      {/if}

      <!-- Flashcards Tab -->
      {#if activeTab === 'flashcards'}
        <div class="flashcards-section">
          {#if pageData.content.flashcards && pageData.content.flashcards.length > 0}
            <div class="flashcard-controls">
              <span class="flashcard-counter">
                Card {currentFlashcardIndex + 1} of {pageData.content.flashcards.length}
              </span>
              <div class="flashcard-actions">
                <button class="btn-action" onclick={shuffleCards} title="Shuffle">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
            </div>

            <div
              class="flashcard"
              class:flipped={showAnswer}
              onclick={flipCard}
              role="button"
              tabindex="0"
              on:keydown={(e) => e.key === 'Enter' && flipCard()}
            >
              <div class="flashcard-inner">
                <div class="flashcard-front">
                  <span class="flashcard-label">Question</span>
                  <p class="flashcard-text">{currentFlashcard?.question}</p>
                  <span class="flashcard-hint">Click to reveal answer</span>
                </div>
                <div class="flashcard-back">
                  <span class="flashcard-label">Answer</span>
                  <p class="flashcard-text">{currentFlashcard?.answer}</p>
                </div>
              </div>
            </div>

            <div class="flashcard-navigation">
              <button class="btn-nav" onclick={prevCard}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
                Previous
              </button>
              <button class="btn-nav btn-nav-next" onclick={nextCard}>
                Next
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {#if currentFlashcard?.chapter}
              <p class="flashcard-chapter">
                From chapter: {currentFlashcard.chapter}
              </p>
            {/if}
          {:else}
            <div class="empty-state">
              <svg class="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 class="empty-title">No flashcards available</h3>
              <p class="empty-text">This study page doesn't have any flashcards yet.</p>
            </div>
          {/if}
        </div>
      {/if}

      <!-- Learning Objectives Tab -->
      {#if activeTab === 'objectives'}
        <div class="objectives-section">
          {#if pageData.content.learningObjectives && pageData.content.learningObjectives.length > 0}
            <ul class="objectives-list">
              {#each pageData.content.learningObjectives as objective, index}
                <li class="objective-item">
                  <span class="objective-number">{index + 1}</span>
                  <span class="objective-text">{objective}</span>
                </li>
              {/each}
            </ul>
          {:else}
            <div class="empty-state">
              <svg class="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              <h3 class="empty-title">No learning objectives</h3>
              <p class="empty-text">This study page doesn't have defined learning objectives.</p>
            </div>
          {/if}
        </div>
      {/if}
    </main>

    <!-- Footer -->
    <footer class="footer">
      <div class="footer-container">
        <p class="footer-text">
          {#if pageData.content?.siteConfig?.footer?.text}
            {pageData.content.siteConfig.footer.text}
          {:else}
            Generated with Study Page Generator
          {/if}
        </p>
        <a href="/" class="footer-link">Create Your Own Study Page</a>
      </div>
    </footer>
  </div>
{/if}

<style>
  /* Layout */
  .study-page {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background-color: #f8fafc;
  }

  /* Navigation */
  .nav {
    background-color: white;
    border-bottom: 1px solid #e2e8f0;
    padding: 1rem 0;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .nav-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1.5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .nav-logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    text-decoration: none;
    color: #1e293b;
    font-weight: 600;
    font-size: 1.125rem;
  }

  .nav-logo:hover {
    color: #3b82f6;
  }

  .nav-logo-icon {
    width: 1.5rem;
    height: 1.5rem;
    color: #3b82f6;
  }

  .nav-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .btn-icon {
    padding: 0.5rem;
    border-radius: 0.5rem;
    background: transparent;
    border: none;
    cursor: pointer;
    color: #64748b;
    transition: background-color 0.15s, color 0.15s;
  }

  .btn-icon:hover {
    background-color: #f1f5f9;
    color: #1e293b;
  }

  .btn-icon svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .btn-secondary {
    display: inline-flex;
    align-items: center;
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    background-color: white;
    border: 1px solid #e2e8f0;
    color: #3b82f6;
    font-weight: 500;
    text-decoration: none;
    transition: background-color 0.15s, border-color 0.15s;
  }

  .btn-secondary:hover {
    background-color: #eff6ff;
    border-color: #3b82f6;
  }

  .btn-primary {
    display: inline-flex;
    align-items: center;
    padding: 0.75rem 1.5rem;
    border-radius: 0.5rem;
    background-color: #3b82f6;
    border: none;
    color: white;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s;
  }

  .btn-primary:hover {
    background-color: #2563eb;
  }

  /* Hero Section */
  .hero {
    background: linear-gradient(to bottom right, #eff6ff, #fdf4ff);
    padding: 3rem 1.5rem;
    text-align: center;
  }

  .hero-container {
    max-width: 800px;
    margin: 0 auto;
  }

  .hero-tag {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background-color: #dbeafe;
    color: #1d4ed8;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 500;
    margin-bottom: 1rem;
  }

  .hero-title {
    font-size: 2.5rem;
    font-weight: 700;
    color: #1e293b;
    margin: 0 0 1rem;
    line-height: 1.2;
  }

  .hero-description {
    font-size: 1.125rem;
    color: #64748b;
    margin: 0 0 1.5rem;
    line-height: 1.6;
  }

  .hero-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem;
    font-size: 0.875rem;
    color: #64748b;
  }

  .hero-meta-item {
    display: flex;
    align-items: center;
    gap: 0.375rem;
  }

  .hero-meta-icon {
    width: 1rem;
    height: 1rem;
    color: #94a3b8;
  }

  /* Tabs */
  .tabs-container {
    background-color: white;
    border-bottom: 1px solid #e2e8f0;
    position: sticky;
    top: 60px;
    z-index: 50;
  }

  .tabs {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1.5rem;
    display: flex;
    gap: 0.5rem;
    overflow-x: auto;
  }

  .tab-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 1rem 1.25rem;
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    color: #64748b;
    font-weight: 500;
    cursor: pointer;
    transition: color 0.15s, border-color 0.15s;
    white-space: nowrap;
  }

  .tab-btn:hover:not(:disabled) {
    color: #1e293b;
  }

  .tab-btn.active {
    color: #3b82f6;
    border-bottom-color: #3b82f6;
  }

  .tab-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .tab-icon {
    width: 1.25rem;
    height: 1.25rem;
  }

  /* Content */
  .content {
    flex: 1;
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem 1.5rem;
    width: 100%;
  }

  /* Chapters */
  .chapters-list {
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  .chapter-card {
    background: white;
    border-radius: 1rem;
    border: 1px solid #e2e8f0;
    overflow: hidden;
    transition: box-shadow 0.15s;
  }

  .chapter-card:hover {
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  }

  .chapter-header {
    background: linear-gradient(to right, #eff6ff, #fdf4ff);
    padding: 1.5rem;
    border-bottom: 1px solid #e2e8f0;
  }

  .chapter-number {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background-color: #dbeafe;
    color: #1d4ed8;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.5rem;
  }

  .chapter-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: #1e293b;
    margin: 0;
  }

  .chapter-subtitle {
    font-size: 1rem;
    color: #64748b;
    margin: 0.5rem 0 0;
  }

  .chapter-content {
    padding: 1.5rem;
    line-height: 1.75;
    color: #374151;
  }

  .chapter-content :global(h1),
  .chapter-content :global(h2),
  .chapter-content :global(h3),
  .chapter-content :global(h4) {
    color: #1e293b;
    margin-top: 1.5rem;
    margin-bottom: 0.75rem;
  }

  .chapter-content :global(p) {
    margin-bottom: 1rem;
  }

  .chapter-content :global(ul),
  .chapter-content :global(ol) {
    margin-bottom: 1rem;
    padding-left: 1.5rem;
  }

  .chapter-content :global(li) {
    margin-bottom: 0.5rem;
  }

  .chapter-content :global(code) {
    background-color: #f1f5f9;
    padding: 0.125rem 0.375rem;
    border-radius: 0.25rem;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.875em;
  }

  .chapter-content :global(pre) {
    background-color: #1e293b;
    color: #f1f5f9;
    padding: 1rem;
    border-radius: 0.5rem;
    overflow-x: auto;
    margin-bottom: 1rem;
  }

  .chapter-content :global(pre code) {
    background: none;
    padding: 0;
  }

  /* Flashcards */
  .flashcards-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
  }

  .flashcard-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    max-width: 500px;
  }

  .flashcard-counter {
    font-size: 0.875rem;
    color: #64748b;
  }

  .flashcard-actions {
    display: flex;
    gap: 0.5rem;
  }

  .btn-action {
    padding: 0.5rem;
    border-radius: 0.5rem;
    background-color: #f1f5f9;
    border: none;
    cursor: pointer;
    color: #64748b;
    transition: background-color 0.15s;
  }

  .btn-action:hover {
    background-color: #e2e8f0;
  }

  .btn-action svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .flashcard {
    width: 100%;
    max-width: 500px;
    height: 300px;
    perspective: 1000px;
    cursor: pointer;
  }

  .flashcard-inner {
    position: relative;
    width: 100%;
    height: 100%;
    transition: transform 0.6s;
    transform-style: preserve-3d;
  }

  .flashcard.flipped .flashcard-inner {
    transform: rotateY(180deg);
  }

  .flashcard-front,
  .flashcard-back {
    position: absolute;
    width: 100%;
    height: 100%;
    backface-visibility: hidden;
    border-radius: 1rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    text-align: center;
  }

  .flashcard-front {
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    color: white;
  }

  .flashcard-back {
    background: linear-gradient(135deg, #10b981, #059669);
    color: white;
    transform: rotateY(180deg);
  }

  .flashcard-label {
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    opacity: 0.8;
    margin-bottom: 1rem;
  }

  .flashcard-text {
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.5;
    margin: 0;
  }

  .flashcard-hint {
    font-size: 0.875rem;
    opacity: 0.7;
    margin-top: 1.5rem;
  }

  .flashcard-navigation {
    display: flex;
    gap: 1rem;
    width: 100%;
    max-width: 500px;
  }

  .btn-nav {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    border-radius: 0.5rem;
    background-color: white;
    border: 1px solid #e2e8f0;
    color: #1e293b;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s, border-color 0.15s;
  }

  .btn-nav:hover {
    background-color: #f8fafc;
    border-color: #cbd5e1;
  }

  .btn-nav svg {
    width: 1rem;
    height: 1rem;
  }

  .btn-nav-next {
    background-color: #3b82f6;
    border-color: #3b82f6;
    color: white;
  }

  .btn-nav-next:hover {
    background-color: #2563eb;
    border-color: #2563eb;
  }

  .flashcard-chapter {
    font-size: 0.875rem;
    color: #64748b;
  }

  /* Learning Objectives */
  .objectives-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .objective-item {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 1.25rem;
    background: white;
    border-radius: 0.75rem;
    border: 1px solid #e2e8f0;
    transition: box-shadow 0.15s;
  }

  .objective-item:hover {
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  }

  .objective-number {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    color: white;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 600;
    flex-shrink: 0;
  }

  .objective-text {
    color: #374151;
    line-height: 1.6;
    margin: 0;
    padding-top: 0.25rem;
  }

  /* Empty State */
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 4rem 2rem;
    text-align: center;
  }

  .empty-icon {
    width: 4rem;
    height: 4rem;
    color: #cbd5e1;
    margin-bottom: 1rem;
  }

  .empty-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: #1e293b;
    margin: 0 0 0.5rem;
  }

  .empty-text {
    color: #64748b;
    margin: 0;
  }

  /* Not Found */
  .not-found {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f8fafc;
  }

  .not-found-content {
    text-align: center;
    padding: 2rem;
  }

  .not-found-icon {
    width: 4rem;
    height: 4rem;
    color: #94a3b8;
    margin-bottom: 1rem;
  }

  .not-found-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: #1e293b;
    margin: 0 0 0.5rem;
  }

  .not-found-message {
    color: #64748b;
    margin: 0 0 1.5rem;
  }

  /* Footer */
  .footer {
    background-color: #1e293b;
    color: #94a3b8;
    padding: 2rem 1.5rem;
    margin-top: auto;
  }

  .footer-container {
    max-width: 1200px;
    margin: 0 auto;
    text-align: center;
  }

  .footer-text {
    font-size: 0.875rem;
    margin: 0 0 0.5rem;
  }

  .footer-link {
    color: #3b82f6;
    text-decoration: none;
    font-size: 0.875rem;
    transition: color 0.15s;
  }

  .footer-link:hover {
    color: #60a5fa;
  }

  /* Responsive */
  @media (max-width: 640px) {
    .hero-title {
      font-size: 1.875rem;
    }

    .chapter-content {
      padding: 1rem;
    }

    .flashcard {
      height: 250px;
    }

    .flashcard-text {
      font-size: 1rem;
    }
  }
</style>
