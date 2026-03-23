// src/lib/generators/template-loader.ts
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { cwd } from 'process';

/**
 * Template types available for page generation
 */
export type TemplateType = 'study' | 'flashcard' | 'chapter' | 'default';

/**
 * Template content structure
 */
export interface TemplateContent {
  html: string;
  css: string;
  js: string;
  version: string;
}

/**
 * Template configuration for page generation
 */
export interface TemplateConfig {
  type: TemplateType;
  theme?: 'light' | 'dark' | 'auto';
  customStyles?: string;
  customScripts?: string;
  includeNavigation?: boolean;
  includeFooter?: boolean;
}

/**
 * Default template paths
 */
const TEMPLATE_PATHS = {
  html: 'static/index.html',
  css: 'static/style.css',
  js: 'static/script.js'
};

/**
 * Template cache for performance
 */
let templateCache: TemplateContent | null = null;
let cacheTimestamp: number = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Load template file content
 */
function loadTemplateFile(filename: string): string {
  const basePath = cwd();
  const filePath = join(basePath, filename);

  if (!existsSync(filePath)) {
    console.warn(`Template file not found: ${filePath}`);
    return '';
  }

  try {
    return readFileSync(filePath, 'utf-8');
  } catch (error) {
    console.error(`Error reading template file ${filePath}:`, error);
    return '';
  }
}

/**
 * Get the base directory for templates
 * In development, uses the static folder
 * In production, uses the bundled static assets
 */
function getTemplateBasePath(): string {
  // Check for custom template path from environment
  if (process.env.TEMPLATE_PATH) {
    return process.env.TEMPLATE_PATH;
  }

  // Default to static directory
  return join(cwd(), 'static');
}

/**
 * Load the default template
 * Caches the result for performance
 */
export async function loadTemplate(config?: TemplateConfig): Promise<TemplateContent> {
  const now = Date.now();

  // Return cached template if valid
  if (templateCache && (now - cacheTimestamp) < CACHE_TTL) {
    return applyTemplateConfig(templateCache, config);
  }

  // Load template files
  const html = loadTemplateFile(TEMPLATE_PATHS.html);
  const css = loadTemplateFile(TEMPLATE_PATHS.css);
  const js = loadTemplateFile(TEMPLATE_PATHS.js);

  // Extract version from template (if available)
  const versionMatch = html.match(/data-version="([^"]+)"/);
  const version = versionMatch ? versionMatch[1] : '1.0';

  templateCache = {
    html,
    css,
    js,
    version
  };

  cacheTimestamp = now;

  return applyTemplateConfig(templateCache, config);
}

/**
 * Apply configuration to template
 */
function applyTemplateConfig(
  template: TemplateContent,
  config?: TemplateConfig
): TemplateContent {
  if (!config) {
    return template;
  }

  let { html, css, js } = template;

  // Apply theme
  if (config.theme === 'dark') {
    css = applyDarkTheme(css);
  } else if (config.theme === 'auto') {
    css = applyAutoTheme(css);
  }

  // Apply custom styles
  if (config.customStyles) {
    css = css + '\n/* Custom Styles */\n' + config.customStyles;
  }

  // Apply custom scripts
  if (config.customScripts) {
    js = js + '\n// Custom Scripts\n' + config.customScripts;
  }

  // Remove navigation if disabled
  if (config.includeNavigation === false) {
    html = removeNavigation(html);
  }

  // Remove footer if disabled
  if (config.includeFooter === false) {
    html = removeFooter(html);
  }

  return { html, css, js, version: template.version };
}

/**
 * Apply dark theme styles
 */
function applyDarkTheme(css: string): string {
  const darkStyles = `
/* Dark Theme Overrides */
:root {
  --background-color: #0f172a;
  --surface-color: #1e293b;
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --border-color: #334155;
}

body {
  background-color: var(--background-color);
  color: var(--text-primary);
}

.card {
  background-color: var(--surface-color);
  border-color: var(--border-color);
}

.hero-section {
  background: linear-gradient(to-br, #1e293b, #0f172a);
}
`;
  return css + darkStyles;
}

/**
 * Apply auto (system preference) theme
 */
function applyAutoTheme(css: string): string {
  const autoStyles = `
/* Auto Theme (follows system preference) */
@media (prefers-color-scheme: dark) {
  :root {
    --background-color: #0f172a;
    --surface-color: #1e293b;
    --text-primary: #f1f5f9;
    --text-secondary: #94a3b8;
    --border-color: #334155;
  }

  body {
    background-color: var(--background-color);
    color: var(--text-primary);
  }

  .card {
    background-color: var(--surface-color);
    border-color: var(--border-color);
  }

  .hero-section {
    background: linear-gradient(to-br, #1e293b, #0f172a);
  }
}
`;
  return css + autoStyles;
}

/**
 * Remove navigation from HTML
 */
function removeNavigation(html: string): string {
  return html.replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '');
}

/**
 * Remove footer from HTML
 */
function removeFooter(html: string): string {
  return html.replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '');
}

/**
 * Template placeholder names for injection
 */
export const PLACEHOLDERS = {
  TITLE: '{{TITLE}}',
  DESCRIPTION: '{{DESCRIPTION}}',
  CONTENT: '{{CONTENT}}',
  STYLES: '{{STYLES}}',
  SCRIPTS: '{{SCRIPTS}}',
  HERO: '{{HERO}}',
  CHAPTERS: '{{CHAPTERS}}',
  FLASHCARDS: '{{FLASHCARDS}}',
  NAVIGATION: '{{NAVIGATION}}',
  FOOTER: '{{FOOTER}}',
  VIEW_COUNT: '{{VIEW_COUNT}}',
  CREATED_DATE: '{{CREATED_DATE}}',
  CUSTOM_HEAD: '{{CUSTOM_HEAD}}',
  META_TAGS: '{{META_TAGS}}'
} as const;

/**
 * Replace placeholders in template
 */
export function replacePlaceholders(
  template: string,
  replacements: Record<string, string>
): string {
  let result = template;

  for (const [key, value] of Object.entries(replacements)) {
    const placeholder = `{{${key.toUpperCase()}}}`;
    result = result.replace(new RegExp(placeholder, 'g'), value);
  }

  return result;
}

/**
 * Inject content into template HTML
 */
export function injectIntoTemplate(
  templateHtml: string,
  options: {
    title?: string;
    description?: string;
    content?: string;
    styles?: string;
    scripts?: string;
    hero?: string;
    chapters?: string;
    flashcards?: string;
    navigation?: string;
    footer?: string;
    viewCount?: number;
    createdDate?: string;
    customHead?: string;
    metaTags?: string;
  }
): string {
  let html = templateHtml;

  // Replace standard placeholders
  if (options.title) {
    html = html.replace(PLACEHOLDERS.TITLE, options.title);
    html = html.replace(/<title>.*?<\/title>/, `<title>${options.title}</title>`);
  }

  if (options.description) {
    html = html.replace(PLACEHOLDERS.DESCRIPTION, options.description);
    const metaDesc = `<meta name="description" content="${options.description}" />`;
    html = html.replace('</head>', `${metaDesc}\n</head>`);
  }

  if (options.content) {
    html = html.replace(PLACEHOLDERS.CONTENT, options.content);
  }

  if (options.styles) {
    // Inject styles into head
    const styleTag = `<style>\n${options.styles}\n</style>`;
    html = html.replace('</head>', `${styleTag}\n</head>`);
  }

  if (options.scripts) {
    // Inject scripts before closing body
    const scriptTag = `<script>\n${options.scripts}\n</script>`;
    html = html.replace('</body>', `${scriptTag}\n</body>`);
  }

  if (options.hero) {
    html = html.replace(PLACEHOLDERS.HERO, options.hero);
  }

  if (options.chapters) {
    html = html.replace(PLACEHOLDERS.CHAPTERS, options.chapters);
  }

  if (options.flashcards) {
    html = html.replace(PLACEHOLDERS.FLASHCARDS, options.flashcards);
  }

  if (options.navigation) {
    html = html.replace(PLACEHOLDERS.NAVIGATION, options.navigation);
  }

  if (options.footer) {
    html = html.replace(PLACEHOLDERS.FOOTER, options.footer);
  }

  if (options.viewCount !== undefined) {
    html = html.replace(PLACEHOLDERS.VIEW_COUNT, options.viewCount.toString());
  }

  if (options.createdDate) {
    html = html.replace(PLACEHOLDERS.CREATED_DATE, options.createdDate);
  }

  if (options.customHead) {
    html = html.replace(PLACEHOLDERS.CUSTOM_HEAD, options.customHead);
  }

  if (options.metaTags) {
    html = html.replace(PLACEHOLDERS.META_TAGS, options.metaTags);
  }

  // Clean up any remaining placeholders
  html = html.replace(/\{\{[A-Z_]+\}\}/g, '');

  return html;
}

/**
 * Generate a complete study page HTML
 */
export async function generateStudyPage(
  pageData: {
    title: string;
    description?: string;
    hero?: {
      tag?: string;
      title?: string;
      subtitle?: string;
      description?: string;
    };
    chapters?: Array<{
      id: string;
      title: string;
      subtitle?: string;
      content: string;
    }>;
    flashcards?: Array<{
      chapter?: string;
      question: string;
      answer: string;
    }>;
    navigation?: {
      logo?: string;
      links?: Array<{ href: string; label: string }>;
    };
    footer?: {
      title?: string;
      text?: string;
    };
  },
  config?: TemplateConfig
): Promise<string> {
  // Load template
  const template = await loadTemplate(config);

  // Build hero section
  const heroHtml = pageData.hero
    ? buildHeroSection(pageData.hero)
    : '';

  // Build chapters HTML
  const chaptersHtml = pageData.chapters
    ? buildChaptersSection(pageData.chapters)
    : '';

  // Build flashcards HTML
  const flashcardsHtml = pageData.flashcards
    ? buildFlashcardsSection(pageData.flashcards)
    : '';

  // Build navigation
  const navigationHtml = pageData.navigation
    ? buildNavigation(pageData.navigation)
    : '';

  // Build footer
  const footerHtml = pageData.footer
    ? buildFooter(pageData.footer)
    : '';

  // Inject content into template
  const finalHtml = injectIntoTemplate(template.html, {
    title: pageData.title,
    description: pageData.description,
    styles: template.css,
    scripts: template.js,
    hero: heroHtml,
    chapters: chaptersHtml,
    flashcards: flashcardsHtml,
    navigation: navigationHtml,
    footer: footerHtml
  });

  return finalHtml;
}

/**
 * Build hero section HTML
 */
function buildHeroSection(hero: NonNullable<pageData['hero']>): string {
  return `
    <section class="hero-section">
      <div class="container">
        ${hero.tag ? `<span class="hero-tag">${hero.tag}</span>` : ''}
        ${hero.title ? `<h1 class="hero-title">${hero.title}</h1>` : ''}
        ${hero.subtitle ? `<h2 class="hero-subtitle">${hero.subtitle}</h2>` : ''}
        ${hero.description ? `<p class="hero-description">${hero.description}</p>` : ''}
      </div>
    </section>
  `;
}

/**
 * Build chapters section HTML
 */
function buildChaptersSection(chapters: NonNullable<pageData['chapters']>): string {
  const chapterCards = chapters.map(chapter => `
    <article id="${chapter.id}" class="chapter-card">
      <h3 class="chapter-title">${chapter.title}</h3>
      ${chapter.subtitle ? `<h4 class="chapter-subtitle">${chapter.subtitle}</h4>` : ''}
      <div class="chapter-content">${chapter.content}</div>
    </article>
  `).join('\n');

  return `
    <section class="chapters-section">
      <div class="container">
        <h2 class="section-title">Chapters</h2>
        <div class="chapters-grid">
          ${chapterCards}
        </div>
      </div>
    </section>
  `;
}

/**
 * Build flashcards section HTML
 */
function buildFlashcardsSection(flashcards: NonNullable<pageData['flashcards']>): string {
  const cards = flashcards.map((card, index) => `
    <div class="flashcard" data-index="${index}" onclick="flipCard(this)">
      <div class="flashcard-inner">
        <div class="flashcard-front">
          <p class="flashcard-question">${card.question}</p>
        </div>
        <div class="flashcard-back">
          <p class="flashcard-answer">${card.answer}</p>
        </div>
      </div>
    </div>
  `).join('\n');

  return `
    <section class="flashcards-section">
      <div class="container">
        <h2 class="section-title">Flashcards</h2>
        <p class="section-subtitle">Click a card to reveal the answer</p>
        <div class="flashcards-grid">
          ${cards}
        </div>
      </div>
    </section>
  `;
}

/**
 * Build navigation HTML
 */
function buildNavigation(nav: NonNullable<pageData['navigation']>): string {
  const links = nav.links
    ? nav.links.map(link => `<a href="${link.href}" class="nav-link">${link.label}</a>`).join('\n')
    : '';

  return `
    <nav class="main-nav">
      <div class="container">
        ${nav.logo ? `<div class="nav-logo">${nav.logo}</div>` : ''}
        <div class="nav-links">
          ${links}
        </div>
      </div>
    </nav>
  `;
}

/**
 * Build footer HTML
 */
function buildFooter(footer: NonNullable<pageData['footer']>): string {
  return `
    <footer class="main-footer">
      <div class="container">
        ${footer.title ? `<h3 class="footer-title">${footer.title}</h3>` : ''}
        ${footer.text ? `<p class="footer-text">${footer.text}</p>` : ''}
      </div>
    </footer>
  `;
}

/**
 * Clear template cache (useful for development)
 */
export function clearTemplateCache(): void {
  templateCache = null;
  cacheTimestamp = 0;
}

export default {
  loadTemplate,
  generateStudyPage,
  injectIntoTemplate,
  replacePlaceholders,
  clearTemplateCache
};
