// src/lib/server/conversion/pptx.ts
import { readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { writeFileSync, unlinkSync } from 'fs';
import type { ConversionResult } from './converter';

/**
 * PPTX to Markdown Converter
 * Extracts content from PowerPoint presentations and converts to structured markdown
 */
export async function convertPPTX(buffer: Buffer, filename: string): Promise<ConversionResult> {
  try {
    // Dynamic import for xlsx library (also handles PPTX structure)
    const JSZip = (await import('jszip')).default;

    // PPTX files are ZIP archives containing XML files
    const zip = await JSZip.loadAsync(buffer);

    // Extract slide content
    const slides: Array<{
      number: number;
      title: string;
      content: string[];
    }> = [];

    // Get slide files
    const slideFiles: string[] = [];
    zip.forEach((relativePath) => {
      if (relativePath.match(/ppt\/slides\/slide\d+\.xml$/)) {
        slideFiles.push(relativePath);
      }
    });

    // Sort slides by number
    slideFiles.sort((a, b) => {
      const numA = parseInt(a.match(/slide(\d+)\.xml$/)?.[1] || '0');
      const numB = parseInt(b.match(/slide(\d+)\.xml$/)?.[1] || '0');
      return numA - numB;
    });

    // Process each slide
    for (let i = 0; i < slideFiles.length; i++) {
      const slidePath = slideFiles[i];
      const slideFile = zip.file(slidePath);

      if (slideFile) {
        const content = await slideFile.async('string');
        const slideData = parseSlideContent(content, i + 1);
        slides.push(slideData);
      }
    }

    // Extract presentation metadata
    let presentationTitle = filename.replace(/\.pptx?$/i, '');

    const coreProps = zip.file('docProps/core.xml');
    if (coreProps) {
      const coreContent = await coreProps.async('string');
      const titleMatch = coreContent.match(/<dc:title>([^<]*)<\/dc:title>/);
      if (titleMatch && titleMatch[1]) {
        presentationTitle = titleMatch[1].trim() || presentationTitle;
      }
    }

    // Convert to markdown
    const markdown = generateMarkdown(presentationTitle, slides);

    return {
      success: true,
      markdown,
      metadata: {
        originalFormat: 'pptx',
        slideCount: slides.length,
        title: presentationTitle
      }
    };

  } catch (error) {
    return {
      success: false,
      markdown: '',
      error: error instanceof Error ? error.message : 'Unknown error converting PPTX'
    };
  }
}

/**
 * Parse slide XML content to extract text and structure
 */
function parseSlideContent(xmlContent: string, slideNumber: number): { number: number; title: string; content: string[] } {
  const content: string[] = [];
  let title = `Slide ${slideNumber}`;

  // Extract all text elements
  // PPTX uses <a:t> tags for text within <a:r> runs
  const textMatches = xmlContent.match(/<a:t>([^<]*)<\/a:t>/g);

  if (textMatches) {
    const texts = textMatches
      .map(match => match.replace(/<\/?a:t>/g, ''))
      .map(text => text.trim())
      .filter(text => text.length > 0);

    // Group text into paragraphs (rough approximation)
    let currentParagraph = '';

    for (const text of texts) {
      if (currentParagraph.length > 0) {
        currentParagraph += ' ' + text;
      } else {
        currentParagraph = text;
      }

      // Heuristic: if we have a sentence or significant text, save it
      if (currentParagraph.length > 50 || text.endsWith('.')) {
        content.push(currentParagraph.trim());
        currentParagraph = '';
      }
    }

    if (currentParagraph.trim().length > 0) {
      content.push(currentParagraph.trim());
    }

    // First non-empty text is usually the title
    if (texts.length > 0) {
      title = texts[0].substring(0, 100); // Limit title length
    }
  }

  // Extract bullet points (numeric bullets in PPTX)
  const bulletMatches = xmlContent.match(/<a:pPr[^>]*buFont[^>]*>[\s\S]*?<a:t>([^<]*)<\/a:t>/g);
  if (bulletMatches) {
    const bullets = bulletMatches
      .map(match => {
        const textMatch = match.match(/<a:t>([^<]*)<\/a:t>/);
        return textMatch ? textMatch[1].trim() : '';
      })
      .filter(text => text.length > 0);

    if (bullets.length > 0) {
      content.push(...bullets.map(b => '• ' + b));
    }
  }

  return {
    number: slideNumber,
    title,
    content
  };
}

/**
 * Generate structured markdown from slides
 */
function generateMarkdown(title: string, slides: Array<{ number: number; title: string; content: string[] }>): string {
  const lines: string[] = [];

  // Add title
  lines.push(`# ${title}`);
  lines.push('');
  lines.push('> Converted from PowerPoint presentation');
  lines.push('');

  // Table of contents for slides
  lines.push('## Table of Contents');
  lines.push('');
  for (const slide of slides) {
    lines.push(`- [Slide ${slide.number}: ${slide.title.substring(0, 50)}](#slide-${slide.number})`);
  }
  lines.push('');

  // Add each slide as a chapter
  for (const slide of slides) {
    lines.push(`## Slide ${slide.number}: ${slide.title}`);
    lines.push('');

    if (slide.content.length > 0) {
      // Filter out the title if it appears as first content
      const contentWithoutTitle = slide.content.filter(c =>
        c !== slide.title && !c.startsWith(slide.title.substring(0, 30))
      );

      for (const paragraph of contentWithoutTitle) {
        if (paragraph.startsWith('• ')) {
          // Already formatted as bullet
          lines.push(paragraph);
        } else {
          // Regular paragraph
          lines.push(paragraph);
        }
      }
      lines.push('');
    } else {
      lines.push('*No content extracted from this slide.*');
      lines.push('');
    }

    // Add slide separator
    lines.push('---');
    lines.push('');
  }

  // Add learning objectives based on content
  lines.push('## Key Points');
  lines.push('');

  // Extract key points from slides (first 5 slides' first content items)
  const keyPoints = slides
    .slice(0, 5)
    .filter(s => s.content.length > 0)
    .map(s => s.content[0])
    .filter(c => c && !c.startsWith('•') && c.length > 20);

  if (keyPoints.length > 0) {
    for (const point of keyPoints) {
      lines.push(`- ${point.substring(0, 150)}${point.length > 150 ? '...' : ''}`);
    }
  } else {
    lines.push('*Extract key points from the presentation content.*');
  }

  lines.push('');

  // Add flashcards section
  lines.push('## Flashcards');
  lines.push('');
  lines.push('```flashcards');

  // Generate flashcards from slide titles and first content
  for (const slide of slides.slice(0, 5)) {
    if (slide.content.length > 0) {
      lines.push(`Q: What is covered in "${slide.title}"?`);
      lines.push(`A: ${slide.content[0].substring(0, 200)}`);
      lines.push('');
    }
  }

  lines.push('```');

  return lines.join('\n');
}

export default convertPPTX;
