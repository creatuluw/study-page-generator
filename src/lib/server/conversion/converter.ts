// src/lib/server/conversion/converter.ts

/**
 * Supported document formats for conversion
 */
export type SupportedFormat = 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'txt' | 'md';

/**
 * Metadata extracted from a converted document
 */
export interface DocumentMetadata {
  /** Original file format */
  originalFormat: SupportedFormat;
  /** Number of pages (if applicable) */
  pages?: number;
  /** Number of words in the document */
  wordCount: number;
  /** Number of characters */
  characterCount: number;
  /** Document title (if detected) */
  title?: string;
  /** Author (if available in metadata) */
  author?: string;
  /** Creation date (if available) */
  createdAt?: Date;
  /** Last modified date (if available) */
  modifiedAt?: Date;
  /** Additional custom metadata */
  [key: string]: string | number | Date | undefined;
}

/**
 * Result of a document conversion operation
 */
export interface ConversionResult {
  /** Whether the conversion was successful */
  success: boolean;
  /** Converted markdown content (if successful) */
  markdown?: string;
  /** Extracted metadata (if successful) */
  metadata?: DocumentMetadata;
  /** Error message (if failed) */
  error?: string;
  /** Original filename */
  originalName: string;
  /** Time taken for conversion in milliseconds */
  processingTime: number;
}

/**
 * Options for conversion operations
 */
export interface ConversionOptions {
  /** Extract images and include as base64 or references */
  extractImages?: boolean;
  /** Maximum file size in bytes */
  maxFileSize?: number;
  /** Preserve formatting in markdown */
  preserveFormatting?: boolean;
  /** Custom heading offset for markdown headers */
  headingOffset?: number;
  /** Include table of contents */
  includeToc?: boolean;
  /** Extract metadata only, skip content */
  metadataOnly?: boolean;
}

/**
 * Document converter interface
 * All converters must implement this interface
 */
export interface DocumentConverter {
  /**
   * The file format this converter handles
   */
  readonly format: SupportedFormat;

  /**
   * Supported MIME types for this converter
   */
  readonly mimeTypes: string[];

  /**
   * File extensions this converter handles
   */
  readonly extensions: string[];

  /**
   * Check if this converter can handle the given file
   * @param filename - The filename to check
   * @param mimeType - The MIME type of the file
   * @returns Whether this converter can handle the file
   */
  canConvert(filename: string, mimeType: string): boolean;

  /**
   * Convert a file to markdown
   * @param filePath - Path to the file to convert
   * @param options - Conversion options
   * @returns Promise resolving to conversion result
   */
  convert(filePath: string, options?: ConversionOptions): Promise<ConversionResult>;

  /**
   * Convert a buffer to markdown
   * @param buffer - The file buffer to convert
   * @param filename - Original filename for reference
   * @param options - Conversion options
   * @returns Promise resolving to conversion result
   */
  convertBuffer?(buffer: Buffer, filename: string, options?: ConversionOptions): Promise<ConversionResult>;
}

/**
 * Base class for document converters
 * Provides common utility methods
 */
export abstract class BaseConverter implements DocumentConverter {
  abstract readonly format: SupportedFormat;
  abstract readonly mimeTypes: string[];
  abstract readonly extensions: string[];

  canConvert(filename: string, mimeType: string): boolean {
    const extension = this.getExtension(filename);
    return (
      this.mimeTypes.includes(mimeType) ||
      this.extensions.includes(extension)
    );
  }

  abstract convert(filePath: string, options?: ConversionOptions): Promise<ConversionResult>;

  /**
   * Get the file extension from a filename
   */
  protected getExtension(filename: string): string {
    const parts = filename.split('.');
    return parts.length > 1 ? parts.pop()!.toLowerCase() : '';
  }

  /**
   * Count words in text
   */
  protected countWords(text: string): number {
    return text
      .trim()
      .split(/\s+/)
      .filter(word => word.length > 0)
      .length;
  }

  /**
   * Count characters in text
   */
  protected countCharacters(text: string): number {
    return text.length;
  }

  /**
   * Clean markdown content
   */
  protected cleanMarkdown(markdown: string): string {
    return markdown
      .replace(/\n{3,}/g, '\n\n') // Replace multiple newlines with double
      .replace(/^\s+|\s+$/g, '') // Trim whitespace
      .replace(/\t+/g, '  '); // Replace tabs with spaces
  }

  /**
   * Estimate processing time for large files
   */
  protected estimateProcessingTime(fileSize: number): number {
    // Rough estimate: 1 second per 100KB
    return Math.ceil(fileSize / (100 * 1024));
  }

  /**
   * Validate file size
   */
  protected validateFileSize(size: number, maxSize?: number): void {
    const limit = maxSize || 50 * 1024 * 1024; // Default 50MB
    if (size > limit) {
      throw new Error(`File size ${size} exceeds maximum allowed size ${limit}`);
    }
  }
}

/**
 * Registry of available converters
 */
export class ConverterRegistry {
  private converters: Map<SupportedFormat, DocumentConverter> = new Map();

  /**
   * Register a converter
   */
  register(converter: DocumentConverter): void {
    this.converters.set(converter.format, converter);
  }

  /**
   * Get a converter for a specific format
   */
  get(format: SupportedFormat): DocumentConverter | undefined {
    return this.converters.get(format);
  }

  /**
   * Find a converter that can handle the given file
   */
  find(filename: string, mimeType: string): DocumentConverter | undefined {
    for (const converter of this.converters.values()) {
      if (converter.canConvert(filename, mimeType)) {
        return converter;
      }
    }
    return undefined;
  }

  /**
   * Get all registered converters
   */
  getAll(): DocumentConverter[] {
    return Array.from(this.converters.values());
  }

  /**
   * Check if a format is supported
   */
  isSupported(format: SupportedFormat): boolean {
    return this.converters.has(format);
  }

  /**
   * Get list of supported formats
   */
  getSupportedFormats(): SupportedFormat[] {
    return Array.from(this.converters.keys());
  }
}

/**
 * Global converter registry instance
 */
export const converterRegistry = new ConverterRegistry();

/**
 * Convert a file to markdown using the appropriate converter
 * @param filePath - Path to the file to convert
 * @param mimeType - MIME type of the file
 * @param options - Conversion options
 * @returns Promise resolving to conversion result
 */
export async function convertFile(
  filePath: string,
  mimeType: string,
  options?: ConversionOptions
): Promise<ConversionResult> {
  const filename = filePath.split('/').pop() || filePath.split('\\').pop() || filePath;
  const converter = converterRegistry.find(filename, mimeType);

  if (!converter) {
    return {
      success: false,
      error: `No converter found for file type: ${mimeType}`,
      originalName: filename,
      processingTime: 0
    };
  }

  try {
    const startTime = Date.now();
    const result = await converter.convert(filePath, options);
    const processingTime = Date.now() - startTime;

    return {
      ...result,
      processingTime
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown conversion error',
      originalName: filename,
      processingTime: 0
    };
  }
}

/**
 * Convert multiple files and merge the results
 * @param files - Array of file paths and their MIME types
 * @param options - Conversion options
 * @returns Promise resolving to merged conversion result
 */
export async function convertFiles(
  files: Array<{ path: string; mimeType: string }>,
  options?: ConversionOptions
): Promise<ConversionResult[]> {
  return Promise.all(
    files.map(file => convertFile(file.path, file.mimeType, options))
  );
}
