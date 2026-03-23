// src/lib/server/generators/content-parser.ts
import { marked } from 'marked';

/**
 * Parsed content structure
 */
export interface ParsedContent {
  title: string;
  description: string;
  chapters: Chapter[];
  flashcards: Flashcard[];
  learningObjectives: string[];
  tags: string[];
  frontmatter: Record<string, unknown>;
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
 * Parse markdown content into structured JSON
 */
export function parseMarkdown(markdown: string): ParsedContent {
  // Extract frontmatter
  const { frontmatter, content } = extractFrontmatter(markdown);

  // Parse title and description
  const title = extractTitle(content) || (frontmatter.title as string) || 'Untitled';
  const description = extractDescription(content) || (frontmatter.description as string) || '';

  // Extract tags from frontmatter or content
  const tags = extractTags(content, frontmatter);

  // Parse chapters
  const chapters = parseChapters(content);

  // Parse flashcards
  const flashcards = parseFlashcards(content);

  // Extract learning objectives
  const learningObjectives = extractLearningObjectives(content);

  return {
    title: title.trim(),
    description: description.trim(),
    chapters,
    flashcards,
    learningObjectives,
    tags,
    frontmatter,
    rawMarkdown: markdown
  };
}

/**
 * Extract YAML frontmatter from markdown
 */
function extractFrontmatter(markdown: string): {
  frontmatter: Record<string, unknown>;
  content: string;
} {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n/;
  const match = markdown.match(frontmatterRegex);

  if (!match) {
    return { frontmatter: {}, content: markdown };
  }

  const frontmatterStr = match[1];
  const content = markdown.slice(match[0].length);

  // Parse YAML-like frontmatter
  const frontmatter: Record<string, unknown> = {};
  const lines = frontmatterStr.split('\n');

  for (const line of lines) {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) continue;

    const key = line.slice(0, colonIndex).trim();
    let value: string | string[] = line.slice(colonIndex + 1).trim();

    // Handle arrays (simple format: key: [item1, item2])
    if (value.startsWith('[') && value.endsWith(']')) {
      value = value
        .slice(1, -1)
        .split(',')
        .map(item => item.trim().replace(/^["']|["']$/g, ''));
      frontmatter[key] = value;
    } else {
      // Remove quotes from string values
      frontmatter[key] = value.replace(/^["']|["']$/g, '');
    }
  }

  return { frontmatter, content };
}

/**
 * Extract title from markdown (first H1)
 */
function extractTitle(content: string): string | null {
  const match = content.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : null;
}

/**
 * Extract description from markdown (first paragraph after title)
 */
function extractDescription(content: string): string | null {
  // Remove title first
  const withoutTitle = content.replace(/^#\s+.+$\n*/m, '');

  // Find first paragraph
  const match = withoutTitle.match(/^([^\n#][^\n]*(?:\n[^\n#][^\n]*)*)/m);
  if (match) {
    const desc = match[1].trim();
    // Limit to first 200 characters
    return desc.length > 200 ? desc.slice(0, 200) + '...' : desc;
  }

  return null;
}

/**
 * Extract tags from content and frontmatter
 */
function extractTags(content: string, frontmatter: Record<string, unknown>): string[] {
  const tags: Set<string> = new Set();

  // From frontmatter
  if (Array.isArray(frontmatter.tags)) {
    frontmatter.tags.forEach(tag => {
      if (typeof tag === 'string') {
        tags.add(tag.toLowerCase().trim());
      }
    });
  } else if (typeof frontmatter.tags === 'string') {
    frontmatter.tags.split(',').forEach(tag => {
      tags.add(tag.toLowerCase().trim());
    });
  }

  // Extract hashtags from content
  const hashtagRegex = /#([a-zA-Z0-9_-]+)/g;
  let match;
  while ((match = hashtagRegex.exec(content)) !== null) {
    tags.add(match[1].toLowerCase());
  }

  return Array.from(tags);
}

/**
 * Parse chapters from markdown content
 */
function parseChapters(content: string): Chapter[] {
  const chapters: Chapter[] = [];

  // Split by headings (H2 or higher)
  const chapterRegex = /^(#{2,})\s+(.+)$/gm;
  const matches = [...content.matchAll(chapterRegex)];

  if (matches.length === 0) {
    // No chapters found, treat entire content as one chapter
    chapters.push({
      id: generateId('chapter'),
      title: 'Content',
      content: content.trim(),
      order: 1
    });
    return chapters;
  }

  // Process each chapter
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const level = match[1].length;
    const title = match[2].trim();
    const startIndex = match.index! + match[0].length;

    // Find end index (start of next chapter or end of content)
    const endIndex = i < matches.length - 1
      ? matches[i + 1].index!
      : content.length;

    // Extract chapter content
    const chapterContent = content.slice(startIndex, endIndex).trim();

    // Extract subtitle (first line after title that doesn't start with #)
    const lines = chapterContent.split('\n');
    let subtitle: string | undefined;
    let contentStartIndex = 0;

    if (lines.length > 0 && !lines[0].startsWith('#')) {
      const firstLine = lines[0].trim();
      if (firstLine.length < 100 && firstLine.length > 0) {
        subtitle = firstLine;
        contentStartIndex = 1;
      }
    }

    const chapterBody = lines.slice(contentStartIndex).join('\n').trim();

    chapters.push({
      id: generateId('chapter'),
      title,
      subtitle,
      content: chapterBody,
      order: i + 1
    });
  }

  return chapters;
}

/**
 * Parse flashcards from markdown content
 */
function parseFlashcards(content: string): Flashcard[] {
  const flashcards: Flashcard[] = [];

  // Pattern 1: ```flashcards code blocks
  const flashcardBlockRegex = /```flashcards\s*\n([\s\S]*?)```/g;
  let match;

  while ((match = flashcardBlockRegex.exec(content)) !== null) {
    const block = match[1];
    const cards = parseFlashcardBlock(block);
    flashcards.push(...cards);
  }

  // Pattern 2: Q: ... A: ... format
  const qaRegex = /(?:Q|Question):\s*(.+?)\n\s*(?:A|Answer):\s*(.+?)(?=\n\s*(?:Q|Question)|$)/gis;

  while ((match = qaRegex.exec(content)) !== null) {
    const question = match[1].trim();
    const answer = match[2].trim();

    // Avoid duplicates
    if (!flashcards.some(f => f.question === question)) {
      flashcards.push({
        id: generateId('flashcard'),
        question,
        answer
      });
    }
  }

  // Pattern 3: Definition format (**Term**: Definition)
  const definitionRegex = /\*\*(.+?)\*\*[,:]?\s*(.+?)(?=\n\n|\n\*\*|$)/g;

  while ((match = definitionRegex.exec(content)) !== null) {
    const term = match[1].trim();
    const definition = match[2].trim();

    // Avoid duplicates
    const question = `What is ${term}?`;
    if (!flashcards.some(f => f.question === question)) {
      flashcards.push({
        id: generateId('flashcard'),
        question,
        answer: definition
      });
    }
  }

  return flashcards;
}

/**
 * Parse flashcard block content
 */
function parseFlashcardBlock(block: string): Flashcard[] {
  const flashcards: Flashcard[] = [];
  const lines = block.trim().split('\n');
  let currentQuestion: string | null = null;
  let currentAnswer: string | null = null;

  for (const line of lines) {
    const trimmedLine = line.trim();

    if (trimmedLine.startsWith('Q:') || trimmedLine.startsWith('Question:')) {
      // Save previous card if exists
      if (currentQuestion && currentAnswer) {
        flashcards.push({
          id: generateId('flashcard'),
          question: currentQuestion,
          answer: currentAnswer
        });
      }
      currentQuestion = trimmedLine.replace(/^(?:Q|Question):\s*/, '').trim();
      currentAnswer = null;
    } else if (trimmedLine.startsWith('A:') || trimmedLine.startsWith('Answer:')) {
      currentAnswer = trimmedLine.replace(/^(?:A|Answer):\s*/, '').trim();
    } else if (currentQuestion && !currentAnswer && trimmedLine) {
      // Continue question on next line
      currentQuestion += ' ' + trimmedLine;
    } else if (currentAnswer && trimmedLine) {
      // Continue answer on next line
      currentAnswer += ' ' + trimmedLine;
    } else if (trimmedLine === '' && currentQuestion && currentAnswer) {
      // Empty line signals end of card
      flashcards.push({
        id: generateId('flashcard'),
        question: currentQuestion,
        answer: currentAnswer
      });
      currentQuestion = null;
      currentAnswer = null;
    }
  }

  // Don't forget the last card
  if (currentQuestion && currentAnswer) {
    flashcards.push({
      id: generateId('flashcard'),
      question: currentQuestion,
      answer: currentAnswer
    });
  }

  return flashcards;
}

/**
 * Extract learning objectives from content
 */
function extractLearningObjectives(content: string): string[] {
  const objectives: string[] = [];

  // Pattern 1: "Learning Objectives" section with list
  const objectivesRegex = /(?:Learning\s*Objectives?|Objectives?|Goals?)\s*\n+([\s\S]*?)(?=\n#{2,}|$)/i;
  const match = content.match(objectivesRegex);

  if (match) {
    const section = match[1];

    // Extract list items
    const listItems = section
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.match(/^[-*]\s+/) || line.match(/^\d+[.)]\s+/))
      .map(line => line.replace(/^[-*\d.)]\s*/, '').trim());

    objectives.push(...listItems);
  }

  // Pattern 2: Standalone bullet points under objectives heading
  const bulletRegex = /^[-*]\s+(.+)$/gm;
  let bulletMatch;

  while ((bulletMatch = bulletRegex.exec(content)) !== null) {
    const item = bulletMatch[1].trim();

    // Check if it looks like a learning objective
    if (item.match(/^(learn|understand|apply|analyze|create|evaluate|identify|explain|describe)/i)) {
      if (!objectives.includes(item)) {
        objectives.push(item);
      }
    }
  }

  return objectives;
}

/**
 * Generate a unique ID with prefix
 */
function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Convert markdown to HTML for rendering
 */
export async function markdownToHtml(markdown: string): Promise<string> {
  const renderer = new marked.Renderer();

  // Custom heading renderer
  renderer.heading = ({ text, depth }) => {
    const slug = text.toLowerCase().replace(/[^\w]+/g, '-');
    return `<h${depth} id="${slug}">${text}</h${depth}>`;
  };

  // Custom link renderer (opens in new tab for external links)
  renderer.link = ({ href, text }) => {
    const isExternal = href.startsWith('http://') || href.startsWith('https://');
    const target = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${href}"${target}>${text}</a>`;
  };

  // Custom code renderer with syntax highlighting classes
  renderer.code = ({ text, lang }) => {
    const language = lang || 'plaintext';
    return `<pre><code class="language-${language}">${escapeHtml(text)}</code></pre>`;
  };

  const html = await marked(markdown, { renderer });
  return html;
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
  const htmlEntities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  return text.replace(/[&<>"']/g, char => htmlEntities[char] || char);
}

/**
 * Get table of contents from parsed content
 */
export function getTableOfContents(content: ParsedContent): Array<{
  id: string;
  title: string;
  level: number;
}> {
  const toc: Array<{ id: string; title: string; level: number }> = [];

  // Add main title
  toc.push({ id: 'main-title', title: content.title, level: 1 });

  // Add chapters
  for (const chapter of content.chapters) {
    toc.push({
      id: chapter.id,
      title: chapter.title,
      level: 2
    });

    // Find subsections in chapter content
    const subsectionRegex = /^(#{3,})\s+(.+)$/gm;
    let match;

    while ((match = subsectionRegex.exec(chapter.content)) !== null) {
      const level = match[1].length;
      const title = match[2].trim();

      toc.push({
        id: generateId('section'),
        title,
        level
      });
    }
  }

  return toc;
}

export default {
  parseMarkdown,
  markdownToHtml,
  getTableOfContents
};
