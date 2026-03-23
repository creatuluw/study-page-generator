// src/lib/server/conversion/docx.ts
import mammoth from 'mammoth';
import type { ConversionResult } from './converter';

/**
 * Converts a DOCX file to Markdown
 * Uses mammoth library for extraction
 */
export async function convertDocx(buffer: Buffer): Promise<ConversionResult> {
  try {
    // Extract raw text and convert to structured content
    const result = await mammoth.convertToHtml({ buffer });

    if (result.messages && result.messages.length > 0) {
      console.warn('DOCX conversion warnings:', result.messages);
    }

    // Convert HTML to Markdown
    const markdown = htmlToMarkdown(result.value);

    // Extract metadata from the document
    const metadata = await extractMetadata(buffer);

    return {
      success: true,
      markdown,
      metadata: {
        originalFormat: 'docx',
        wordCount: countWords(markdown),
        ...metadata
      }
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to convert DOCX file'
    };
  }
}

/**
 * Extracts metadata from DOCX file
 */
async function extractMetadata(buffer: Buffer): Promise<{
  title?: string;
  author?: string;
  subject?: string;
}> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value;

    // Try to extract title from first non-empty line
    const lines = text.split('\n').filter(line => line.trim());
    const title = lines[0]?.trim().slice(0, 200); // Limit title length

    return {
      title: title || undefined
    };
  } catch {
    return {};
  }
}

/**
 * Converts HTML to Markdown
 * Handles common HTML elements and preserves structure
 */
function htmlToMarkdown(html: string): string {
  let markdown = html;

  // Remove excessive whitespace
  markdown = markdown.replace(/\s+/g, ' ');

  // Convert headings
  markdown = markdown.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '\n# $1\n');
  markdown = markdown.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n## $1\n');
  markdown = markdown.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '\n### $1\n');
  markdown = markdown.replace(/<h4[^>]*>(.*?)<\/h4>/gi, '\n#### $1\n');
  markdown = markdown.replace(/<h5[^>]*>(.*?)<\/h5>/gi, '\n##### $1\n');
  markdown = markdown.replace(/<h6[^>]*>(.*?)<\/h6>/gi, '\n###### $1\n');

  // Convert paragraphs
  markdown = markdown.replace(/<p[^>]*>(.*?)<\/p>/gi, '\n$1\n');

  // Convert line breaks
  markdown = markdown.replace(/<br\s*\/?>/gi, '\n');

  // Convert strong/bold
  markdown = markdown.replace(/<(strong|b)[^>]*>(.*?)<\/(strong|b)>/gi, '**$2**');

  // Convert em/italic
  markdown = markdown.replace(/<(em|i)[^>]*>(.*?)<\/(em|i)>/gi, '*$2*');

  // Convert links
  markdown = markdown.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)');

  // Convert lists
  markdown = markdown.replace(/<ul[^>]*>/gi, '\n');
  markdown = markdown.replace(/<\/ul>/gi, '\n');
  markdown = markdown.replace(/<ol[^>]*>/gi, '\n');
  markdown = markdown.replace(/<\/ol>/gi, '\n');
  markdown = markdown.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n');

  // Convert tables (basic conversion)
  markdown = convertTables(markdown);

  // Convert code blocks
  markdown = markdown.replace(/<pre[^>]*><code[^>]*>(.*?)<\/code><\/pre>/gis, '\n```\n$1\n```\n');
  markdown = markdown.replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`');

  // Convert blockquotes
  markdown = markdown.replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gis, (_, content) => {
    const lines = content.trim().split('\n');
    return lines.map((line: string) => `> ${line}`).join('\n');
  });

  // Convert horizontal rules
  markdown = markdown.replace(/<hr\s*\/?>/gi, '\n---\n');

  // Remove remaining HTML tags
  markdown = markdown.replace(/<[^>]+>/g, '');

  // Decode HTML entities
  markdown = decodeHtmlEntities(markdown);

  // Clean up excessive newlines
  markdown = markdown.replace(/\n{3,}/g, '\n\n');

  // Trim whitespace
  markdown = markdown.trim();

  return markdown;
}

/**
 * Converts HTML tables to Markdown tables
 */
function convertTables(html: string): string {
  // Find table elements
  const tableRegex = /<table[^>]*>(.*?)<\/table>/gis;

  return html.replace(tableRegex, (_, tableContent) => {
    const rows: string[][] = [];

    // Extract rows
    const rowRegex = /<tr[^>]*>(.*?)<\/tr>/gis;
    let match;
    let processedContent = tableContent;

    while ((match = rowRegex.exec(processedContent)) !== null) {
      const rowContent = match[1];
      const cells: string[] = [];

      // Extract cells (both th and td)
      const cellRegex = /<(th|td)[^>]*>(.*?)<\/(th|td)>/gis;
      let cellMatch;
      let processedRowContent = rowContent;

      while ((cellMatch = cellRegex.exec(processedRowContent)) !== null) {
        cells.push(cellMatch[2].trim());
      }

      if (cells.length > 0) {
        rows.push(cells);
      }
    }

    if (rows.length === 0) {
      return '';
    }

    // Build Markdown table
    const numCols = Math.max(...rows.map(r => r.length));
    const markdownRows: string[] = [];

    // Header row
    const header = rows[0];
    markdownRows.push('| ' + header.concat(Array(numCols - header.length).fill('')).join(' | ') + ' |');

    // Separator
    markdownRows.push('| ' + Array(numCols).fill('---').join(' | ') + ' |');

    // Data rows
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      markdownRows.push('| ' + row.concat(Array(numCols - row.length).fill('')).join(' | ') + ' |');
    }

    return '\n' + markdownRows.join('\n') + '\n';
  });
}

/**
 * Decodes common HTML entities
 */
function decodeHtmlEntities(text: string): string {
  const entities: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&nbsp;': ' ',
    '&mdash;': '—',
    '&ndash;': '–',
    '&hellip;': '...',
    '&copy;': '©',
    '&reg;': '®',
    '&trade;': '™'
  };

  let decoded = text;
  for (const [entity, char] of Object.entries(entities)) {
    decoded = decoded.replace(new RegExp(entity, 'g'), char);
  }

  // Decode numeric entities
  decoded = decoded.replace(/&#(\d+);/g, (_, code) => {
    return String.fromCharCode(parseInt(code, 10));
  });

  return decoded;
}

/**
 * Counts words in text
 */
function countWords(text: string): number {
  const words = text.trim().split(/\s+/).filter(word => word.length > 0);
  return words.length;
}

export default convertDocx;
