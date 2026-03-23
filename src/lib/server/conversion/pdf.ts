// src/lib/server/conversion/pdf.ts
import { marked } from 'marked';
import type { ConversionResult } from './converter';

/**
 * PDF to Markdown Converter
 * Uses pdf-parse to extract text content from PDF files
 * and converts it to structured markdown
 */
export async function convertPdfToMarkdown(buffer: Buffer): Promise<ConversionResult> {
  try {
    // Dynamic import for pdf-parse (ESM compatibility)
    const pdfParse = (await import('pdf-parse')).default;

    // Parse PDF with options
    const options = {
      pagerender: renderPage,
      max: 0, // No page limit
      version: 'v1.10.100'
    };

    // Track page content for structure
    const pageContents: string[] = [];

    // Custom page renderer to capture structured content
    function renderPage(pageData: any) {
      const renderOptions = {
        normalizeWhitespace: true,
        disableCombinedImageItems: false
      };

      // Extract text content from page
      let textContent = pageData.getTextContent
        ? await pageData.getTextContent(renderOptions)
        : null;

      if (textContent) {
        let pageText = '';
        let lastY = -1;
        let currentLine = '';

        for (const item of textContent.items) {
          // Detect line breaks based on Y position
          if (lastY !== -1 && Math.abs(item.transform[5] - lastY) > 5) {
            if (currentLine.trim()) {
              pageText += currentLine.trim() + '\n';
            }
            currentLine = item.str;
          } else {
            currentLine += item.str;
          }
          lastY = item.transform[5];
        }

        if (currentLine.trim()) {
          pageText += currentLine.trim() + '\n';
        }

        pageContents.push(pageText);
      }

      return pageContent.text;
    }

    // Parse the PDF
    const pdfData = await pdfParse(buffer, options);

    // Get the raw text content
    let markdown = pdfData.text;

    // Process the text to create better markdown structure
    markdown = processPdfText(markdown, pdfData.numpages);

    // Extract metadata
    const metadata = {
      originalFormat: 'pdf' as const,
      wordCount: countWords(markdown),
      pageCount: pdfData.numpages,
      title: pdfData.info?.Title || undefined,
      author: pdfData.info?.Author || undefined,
      subject: pdfData.info?.Subject || undefined
    };

    return {
      success: true,
      markdown: markdown.trim(),
      metadata
    };
  } catch (error) {
    console.error('PDF conversion error:', error);
    return {
      success: false,
      markdown: '',
      error: error instanceof Error ? error.message : 'Failed to convert PDF'
    };
  }
}

/**
 * Process extracted PDF text into structured markdown
 */
function processPdfText(text: string, numPages: number): string {
  // Split into paragraphs (double newlines)
  let paragraphs = text.split(/\n\s*\n/);

  // Process each paragraph
  const processedParagraphs: string[] = [];
  let currentHeading: string | null = null;

  for (let i = 0; i < paragraphs.length; i++) {
    let paragraph = paragraphs[i].trim();

    if (!paragraph) continue;

    // Detect potential headings
    const headingResult = detectHeading(paragraph, processedParagraphs);

    if (headingResult.isHeading) {
      // Add the previous content if exists
      if (currentHeading) {
        // Already have a heading, this might be a subheading
      }
      currentHeading = headingResult.text;
      paragraph = headingResult.text;
    } else {
      // Clean up paragraph text
      paragraph = cleanParagraph(paragraph);
    }

    processedParagraphs.push(paragraph);
  }

  // Join with double newlines for proper markdown
  let markdown = processedParagraphs.join('\n\n');

  // Post-processing
  markdown = postProcess(markdown);

  return markdown;
}

/**
 * Detect if a paragraph is a heading
 */
function detectHeading(
  paragraph: string,
  previousParagraphs: string[]
): { isHeading: boolean; text: string; level: number } {
  // Short paragraphs (less than 50 chars) that don't end with punctuation
  if (paragraph.length < 50 && !paragraph.match(/[.!?,;:]$/)) {
    // Check if it looks like a title (capitalized, short)
    const words = paragraph.split(/\s+/);
    const capitalized = words.filter(w => w[0] === w[0]?.toUpperCase()).length;

    if (capitalized / words.length > 0.6 || paragraph.length < 30) {
      // Determine heading level based on content
      let level = 2;

      // Main titles are usually shorter and more prominent
      if (paragraph.length < 20 || words.length <= 3) {
        level = 1;
      } else if (paragraph.length < 40 || words.length <= 6) {
        level = 2;
      } else {
        level = 3;
      }

      // Add markdown heading
      const headingPrefix = '#'.repeat(level);
      return {
        isHeading: true,
        text: `${headingPrefix} ${paragraph}`,
        level
      };
    }
  }

  // Check for common heading patterns
  const headingPatterns = [
    /^chapter\s+\d+/i,
    /^section\s+\d+/i,
    /^part\s+\d+/i,
    /^introduction$/i,
    /^conclusion$/i,
    /^abstract$/i,
    /^summary$/i,
    /^references$/i,
    /^appendix/i,
    /^[1-9]\.\s/,  // Numbered sections
    /^[1-9]\.[1-9]\s/  // Numbered subsections
  ];

  for (const pattern of headingPatterns) {
    if (pattern.test(paragraph.trim())) {
      return {
        isHeading: true,
        text: `## ${paragraph.trim()}`,
        level: 2
      };
    }
  }

  return { isHeading: false, text: paragraph, level: 0 };
}

/**
 * Clean up paragraph text
 */
function cleanParagraph(paragraph: string): string {
  // Remove excessive whitespace
  paragraph = paragraph.replace(/[ \t]+/g, ' ');

  // Fix line breaks within sentences
  paragraph = paragraph.replace(/([a-z,;:])\n([a-z])/gi, '$1 $2');

  // Fix hyphenated words at line breaks
  paragraph = paragraph.replace(/(\w)-\n(\w)/g, '$1$2');

  // Remove control characters
  paragraph = paragraph.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');

  return paragraph;
}

/**
 * Post-process markdown content
 */
function postProcess(markdown: string): string {
  // Normalize multiple blank lines
  markdown = markdown.replace(/\n{3,}/g, '\n\n');

  // Remove spaces before newlines
  markdown = markdown.replace(/ +\n/g, '\n');

  // Fix heading formatting
  markdown = markdown.replace(/^(#{1,6})\s*(.+)$/gm, '$1 $2');

  // Convert URLs to markdown links
  const urlPattern = /(https?:\/\/[^\s<]+[^<.,:;"')\]\s])/g;
  markdown = markdown.replace(urlPattern, '[$1]($1)');

  // Detect and format lists
  const lines = markdown.split('\n');
  const processedLines: string[] = [];
  let inList = false;

  for (const line of lines) {
    // Detect bullet points (common patterns in PDFs)
    const bulletMatch = line.match(/^\s*[-•*]\s+(.+)$/);
    const numberedMatch = line.match(/^\s*(\d+)[.)]\s+(.+)$/);

    if (bulletMatch) {
      processedLines.push(`- ${bulletMatch[1]}`);
      inList = true;
    } else if (numberedMatch) {
      processedLines.push(`${numberedMatch[1]}. ${numberedMatch[2]}`);
      inList = true;
    } else {
      if (inList && line.trim() && !line.startsWith('#')) {
        // Check if this line continues the previous line
        const lastLine = processedLines[processedLines.length - 1];
        if (lastLine && !lastLine.endsWith('.') && !lastLine.endsWith(':')) {
          processedLines[processedLines.length - 1] += ' ' + line.trim();
          continue;
        }
      }
      inList = false;
      processedLines.push(line);
    }
  }

  markdown = processedLines.join('\n');

  return markdown;
}

/**
 * Count words in text
 */
function countWords(text: string): number {
  const words = text.trim().split(/\s+/).filter(w => w.length > 0);
  return words.length;
}

/**
 * Detect flashcards in content
 * Common patterns in study materials
 */
export function extractFlashcards(markdown: string): Array<{ question: string; answer: string }> {
  const flashcards: Array<{ question: string; answer: string }> = [];

  // Pattern 1: Q: ... A: ...
  const qaPattern = /(?:Q|Question)[:.]?\s*(.+?)\n(?:A|Answer)[:.]?\s*(.+?)(?=\n\n|\n(?:Q|Question)|$)/gis;
  let match;

  while ((match = qaPattern.exec(markdown)) !== null) {
    flashcards.push({
      question: match[1].trim(),
      answer: match[2].trim()
    });
  }

  // Pattern 2: Bold term followed by definition
  const definitionPattern = /\*\*(.+?)\*\*[,:]?\s*(.+?)(?=\n\n|\n\*\*|$)/g;

  while ((match = definitionPattern.exec(markdown)) !== null) {
    // Avoid duplicates with Q&A pattern
    const question = `What is ${match[1].trim()}?`;
    if (!flashcards.some(f => f.question === question)) {
      flashcards.push({
        question,
        answer: match[2].trim()
      });
    }
  }

  return flashcards;
}

export default convertPdfToMarkdown;
