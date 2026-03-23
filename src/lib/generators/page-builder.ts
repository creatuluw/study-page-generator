// src/lib/generators/page-builder.ts
import { db } from '$lib/server/database';
import { marked } from 'marked';
import { nanoid } from 'nanoid';
import type { Upload, GeneratedPage } from '@prisma/client';

/**
 * Page data structure for generated pages
 */
export interface PageData {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: PageContent;
  templateVersion: string;
  uploadIds: string[];
  createdAt: Date;
}

/**
 * Content structure for the generated page
 */
export interface PageContent {
  chapters: Chapter[];
  flashcards: Flashcard[];
  learningObjectives: string[];
  siteConfig: SiteConfig;
  rawMarkdown: string;
}

/**
 * Chapter structure
 */
export interface Chapter {
  id: string;
  title: string;
  subtitle?: string;
  content: string;
  order: number;
}

/**
 * Flashcard structure
 */
export interface Flashcard {
  id: string;
  chapter?: string;
  question: string;
  answer: string;
}

/**
 * Site configuration for template rendering
 */
export interface SiteConfig {
  hero: HeroConfig;
  sectionHeader: SectionHeaderConfig;
  footer: FooterConfig;
  nav: NavConfig;
  pageTitle: string;
}

export interface HeroConfig {
  tag: string;
  title: string;
  subtitleHeading: string;
  description: string;
  tags: string[];
  actionCards: ActionCard[];
  ctaBanner: CTABanner;
}

export interface ActionCard {
  icon: string;
  title: string;
  description: string;
  href?: string;
}

export interface CTABanner {
  primaryButton: { text: string; href: string };
  secondaryButton?: { text: string; onclick?: string };
}

export interface SectionHeaderConfig {
  title: string;
  subtitle?: string;
}

export interface FooterConfig {
  title: string;
  text: string;
}

export interface NavConfig {
  logo: string;
}

/**
 * Build page data from uploads
 * @param uploadIds - Array of upload IDs to combine
 * @param options - Page generation options
 * @returns Page data structure
 */
export async function buildPage(
  uploadIds: string[],
  options: {
    title?: string;
    description?: string;
    userId?: string;
  } = {}
): Promise<PageData> {
  // Fetch uploads from database
  const uploads = await db.uploads.findByIds(uploadIds);

  if (!uploads || uploads.length === 0) {
    throw new Error('No uploads found for the provided IDs');
  }

  // Verify all uploads are converted
  const pendingUploads = uploads.filter(u => u.status !== 'CONVERTED');
  if (pendingUploads.length > 0) {
    throw new Error(
      `Some uploads are not yet converted: ${pendingUploads.map(u => u.originalName).join(', ')}`
    );
  }

  // Combine all markdown content
  const combinedMarkdown = uploads
    .map(u => u.markdownContent)
    .filter(Boolean)
    .join('\n\n---\n\n');

  if (!combinedMarkdown.trim()) {
    throw new Error('No content found in uploads');
  }

  // Parse the combined markdown
  const parsed = parseMarkdown(combinedMarkdown);

  // Build chapters from parsed content
  const chaptersData = buildChapters(parsed);

  // Generate flashcards
  const flashcardsData = generateFlashcards(parsed, chaptersData);

  // Extract learning objectives
  const learningObjectives = extractLearningObjectives(parsed);

  // Build site configuration
  const siteConfig = buildSiteConfig(
    options.title || parsed.title || 'Study Page',
    options.description || parsed.description || 'Generated study materials',
    parsed.tags || []
  );

  // Generate unique slug
  const slug = generateSlug(options.title || parsed.title || 'study-page');

  // Create page data
  const pageData: PageData = {
    id: nanoid(),
    slug,
    title: options.title || parsed.title || 'Study Page',
    description: options.description || parsed.description || 'Interactive study materials',
    content: {
      chapters: chaptersData,
      flashcards: flashcardsData,
      learningObjectives,
      siteConfig,
      rawMarkdown: combinedMarkdown
    },
    templateVersion: '1.0',
    uploadIds,
    createdAt: new Date()
  };

  return pageData;
}

/**
 * Parse markdown content to extract structure
 */
function parseMarkdown(markdown: string): ParsedContent {
  // Extract frontmatter if present
  const frontmatter = extractFrontmatter(markdown);
  let content = markdown;

  // Remove frontmatter from content
  if (frontmatter.raw) {
    content = content.replace(frontmatter.raw, '').trim();
  }

  // Parse with marked for additional processing
  const tokens = marked.lexer(content);

  // Extract chapters (h2 sections)
  const chapters = parseChapters(content);

  // Extract flashcards from special syntax
  const flashcards = parseFlashcards(content);

  return {
    title: frontmatter.title || extractTitle(tokens),
    description: frontmatter.description || extractDescription(tokens),
    tags: frontmatter.tags || [],
    actionCards: frontmatter.actionCards || [],
    ctaBanner: frontmatter.ctaBanner,
    chapters,
    flashcards,
    content,
    tokens
  };
}

/**
 * Extract frontmatter from markdown
 */
function extractFrontmatter(markdown: string): {
  title?: string;
  description?: string;
  tags?: string[];
  actionCards?: ActionCard[];
  ctaBanner?: CTABanner;
  raw?: string;
} {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---/;
  const match = markdown.match(frontmatterRegex);

  if (!match) {
    return {};
  }

  const raw = match[0];
  const yaml = match[1];
  const result: Record<string, any> = {};

  // Simple YAML parsing
  const lines = yaml.split('\n');
  for (const line of lines) {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) continue;

    const key = line.slice(0, colonIndex).trim();
    let value = line.slice(colonIndex + 1).trim();

    // Handle arrays
    if (value.startsWith('[') && value.endsWith(']')) {
      value = value.slice(1, -1);
      result[key] = value.split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
    } else if (value === 'true' || value === 'false') {
      result[key] = value === 'true';
    } else if (!isNaN(Number(value))) {
      result[key] = Number(value);
    } else {
      result[key] = value.replace(/^["']|["']$/g, '');
    }
  }

  return { ...result, raw };
}

/**
 * Extract title from tokens
 */
function extractTitle(tokens: marked.Token[]): string {
  const heading = tokens.find(t => t.type === 'heading' && 'depth' in t && t.depth === 1);
  if (heading && 'text' in heading) {
    return heading.text;
  }
  return 'Untitled';
}

/**
 * Extract description from tokens
 */
function extractDescription(tokens: marked.Token[]): string {
  const paragraph = tokens.find(t => t.type === 'paragraph');
  if (paragraph && 'text' in paragraph) {
    return paragraph.text.slice(0, 200);
  }
  return '';
}

/**
 * Parse chapters from markdown content
 */
function parseChapters(markdown: string): Chapter[] {
  const chapters: Chapter[] = [];
  const chapterRegex = /^##\s+(.+?)(?:\n|$)/gm;

  let match;
  let lastIndex = 0;
  const matches: Array<{ title: string; index: number }> = [];

  // Find all chapter headings
  while ((match = chapterRegex.exec(markdown)) !== null) {
    matches.push({
      title: match[1].trim(),
      index: match.index
    });
  }

  // Extract content for each chapter
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index;
    const end = i < matches.length - 1 ? matches[i + 1].index : markdown.length;
    const content = markdown.slice(start, end).trim();

    // Extract subtitle (first paragraph after title)
    const lines = content.split('\n');
    let subtitle = '';
    for (let j = 1; j < lines.length; j++) {
      const line = lines[j].trim();
      if (line && !line.startsWith('#')) {
        subtitle = line.slice(0, 100);
        break;
      }
    }

    chapters.push({
      id: `chapter-${i + 1}`,
      title: matches[i].title,
      subtitle,
      content,
      order: i + 1
    });
  }

  return chapters;
}

/**
 * Parse flashcards from markdown content
 */
function parseFlashcards(markdown: string): Flashcard[] {
  const flashcards: Flashcard[] = [];

  // Pattern 1: Q: ... A: ... format
  const qaPattern = /(?:Q|Question)[:.]?\s*(.+?)\n(?:A|Answer)[:.]?\s*(.+?)(?=\n\n|\n(?:Q|Question)|$)/gis;
  let match;

  while ((match = qaPattern.exec(markdown)) !== null) {
    flashcards.push({
      id: `flashcard-${flashcards.length + 1}`,
      question: match[1].trim(),
      answer: match[2].trim()
    });
  }

  // Pattern 2: ```flashcards code block
  const flashcardBlockPattern = /```flashcards\s*\n([\s\S]*?)```/g;
  while ((match = flashcardBlockPattern.exec(markdown)) !== null) {
    const block = match[1];
    const lines = block.split('\n').filter(l => l.trim());

    for (const line of lines) {
      // Format: Q: question | A: answer
      const cardMatch = line.match(/Q:\s*(.+?)\s*\|\s*A:\s*(.+)/i);
      if (cardMatch) {
        flashcards.push({
          id: `flashcard-${flashcards.length + 1}`,
          question: cardMatch[1].trim(),
          answer: cardMatch[2].trim()
        });
      }
    }
  }

  // Pattern 3: **Term**: Definition format
  const definitionPattern = /\*\*(.+?)\*\*[,:]?\s*(.+?)(?=\n\n|\n\*\*|$)/g;
  while ((match = definitionPattern.exec(markdown)) !== null) {
    const term = match[1].trim();
    const definition = match[2].trim();

    // Avoid duplicates
    if (!flashcards.some(f => f.question.includes(term))) {
      flashcards.push({
        id: `flashcard-${flashcards.length + 1}`,
        question: `What is ${term}?`,
        answer: definition
      });
    }
  }

  return flashcards;
}

/**
 * Build chapters from parsed content
 */
function buildChapters(parsed: ParsedContent): Chapter[] {
  if (parsed.chapters && parsed.chapters.length > 0) {
    return parsed.chapters.map((ch, i) => ({
      ...ch,
      id: ch.id || `chapter-${i + 1}`,
      order: ch.order || i + 1
    }));
  }

  // If no chapters found, create one from the content
  return [{
    id: 'chapter-1',
    title: parsed.title || 'Content',
    content: parsed.content,
    order: 1
  }];
}

/**
 * Generate flashcards from parsed content
 */
function generateFlashcards(parsed: ParsedContent, chapters: Chapter[]): Flashcard[] {
  const flashcards: Flashcard[] = [...parsed.flashcards];

  // Generate flashcards for each chapter if not enough exist
  if (flashcards.length < 5 && chapters.length > 0) {
    for (const chapter of chapters) {
      // Extract key sentences for flashcard generation
      const sentences = chapter.content
        .split(/[.!?]+/)
        .filter(s => s.trim().length > 20 && s.trim().length < 200);

      for (const sentence of sentences.slice(0, 3)) {
        const trimmed = sentence.trim();
        if (trimmed && !flashcards.some(f => f.answer === trimmed)) {
          // Create a question from the sentence
          const question = generateQuestion(trimmed);
          flashcards.push({
            id: `flashcard-${flashcards.length + 1}`,
            chapter: chapter.title,
            question,
            answer: trimmed
          });
        }
      }
    }
  }

  return flashcards.slice(0, 50); // Limit to 50 flashcards
}

/**
 * Generate a question from an answer sentence
 */
function generateQuestion(sentence: string): string {
  // Remove common prefixes
  const cleaned = sentence
    .replace(/^(The|A|An|This|These|That|Those)\s+/i, '')
    .replace(/\s+(is|are|was|were|will be|has been|have been)\s+/i, ' ')
    .trim();

  // Truncate to reasonable length
  const truncated = cleaned.length > 50 ? cleaned.slice(0, 50) + '...' : cleaned;

  return `What do you know about ${truncated.toLowerCase()}?`;
}

/**
 * Extract learning objectives from content
 */
function extractLearningObjectives(parsed: ParsedContent): string[] {
  const objectives: string[] = [];

  // Look for learning objectives section
  const loPattern = /(?:learning\s+objectives?|objectives?|goals?)\s*\n([\s\S]*?)(?=\n#|\n##|$)/i;
  const match = parsed.content.match(loPattern);

  if (match) {
    const lines = match[1].split('\n').filter(l => l.trim());
    for (const line of lines) {
      const objective = line.replace(/^[-*•]\s*/, '').trim();
      if (objective && objective.length > 10) {
        objectives.push(objective);
      }
    }
  }

  // If no objectives found, generate from chapters
  if (objectives.length === 0 && parsed.chapters.length > 0) {
    for (const chapter of parsed.chapters.slice(0, 5)) {
      objectives.push(`Understand the concepts in ${chapter.title}`);
    }
  }

  return objectives;
}

/**
 * Build site configuration
 */
function buildSiteConfig(
  title: string,
  description: string,
  tags: string[]
): SiteConfig {
  return {
    hero: {
      tag: tags[0] || 'Study Material',
      title,
      subtitleHeading: 'Interactive Learning',
      description,
      tags: tags.length > 0 ? tags : ['Study', 'Learning', 'Education'],
      actionCards: [
        {
          icon: 'book',
          title: 'Chapters',
          description: 'Read through organized content sections'
        },
        {
          icon: 'cards',
          title: 'Flashcards',
          description: 'Test your knowledge with interactive cards'
        },
        {
          icon: 'target',
          title: 'Objectives',
          description: 'Track your learning goals'
        }
      ],
      ctaBanner: {
        primaryButton: {
          text: 'Start Learning',
          href: '#chapters'
        },
        secondaryButton: {
          text: 'View Flashcards',
          onclick: 'scrollToFlashcards()'
        }
      }
    },
    sectionHeader: {
      title: 'Course Content',
      subtitle: 'Explore the material section by section'
    },
    footer: {
      title,
      text: 'Generated with Study Page Generator'
    },
    nav: {
      logo: 'Study Page'
    },
    pageTitle: `${title} - Study Page`
  };
}

/**
 * Generate a unique slug from title
 */
function generateSlug(title: string): string {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);

  // Add random suffix for uniqueness
  const suffix = nanoid(6);

  return `${baseSlug}-${suffix}`;
}

/**
 * Save page to database
 */
export async function savePage(pageData: PageData, userId?: string): Promise<GeneratedPage> {
  const page = await db.pages.create({
    slug: pageData.slug,
    title: pageData.title,
    description: pageData.description,
    content: pageData.content,
    uploadIds: pageData.uploadIds,
    userId,
    templateVersion: pageData.templateVersion
  });

  return page;
}

/**
 * Load page by slug
 */
export async function loadPage(slug: string): Promise<PageData | null> {
  const page = await db.pages.findBySlug(slug);

  if (!page) {
    return null;
  }

  // Increment view count
  await db.pages.incrementViewCount(slug);

  return {
    id: page.id,
    slug: page.slug,
    title: page.title,
    description: page.description || '',
    content: page.content as PageContent,
    templateVersion: page.templateVersion,
    uploadIds: page.uploadIds,
    createdAt: page.createdAt
  };
}

// Types
interface ParsedContent {
  title: string;
  description: string;
  tags: string[];
  actionCards?: ActionCard[];
  ctaBanner?: CTABanner;
  chapters: Chapter[];
  flashcards: Flashcard[];
  content: string;
  tokens: marked.Token[];
}

export default {
  buildPage,
  savePage,
  loadPage,
  generateSlug
};
