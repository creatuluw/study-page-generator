// src/lib/utils/validators.ts

/**
 * Input validation utilities
 */

// ============================================================================
// File Validation
// ============================================================================

/**
 * Allowed MIME types for file uploads
 */
export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/markdown'
];

/**
 * Allowed file extensions
 */
export const ALLOWED_EXTENSIONS = [
  '.pdf',
  '.docx',
  '.xlsx',
  '.pptx',
  '.txt',
  '.md'
];

/**
 * Maximum file size in bytes (50MB)
 */
export const MAX_FILE_SIZE = 50 * 1024 * 1024;

/**
 * Maximum number of files per upload
 */
export const MAX_FILES_PER_UPLOAD = 10;

/**
 * Validate file MIME type
 */
export function isValidMimeType(mimeType: string): boolean {
  return ALLOWED_MIME_TYPES.includes(mimeType);
}

/**
 * Validate file extension
 */
export function isValidExtension(filename: string): boolean {
  const ext = '.' + filename.split('.').pop()?.toLowerCase();
  return ALLOWED_EXTENSIONS.includes(ext);
}

/**
 * Validate file size
 */
export function isValidFileSize(size: number, maxSize: number = MAX_FILE_SIZE): boolean {
  return size > 0 && size <= maxSize;
}

/**
 * Validate file for upload
 */
export function validateFile(file: File): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check file size
  if (!isValidFileSize(file.size)) {
    errors.push(`File "${file.name}" exceeds maximum size of ${formatFileSize(MAX_FILE_SIZE)}`);
  }

  // Check MIME type
  const mimeType = file.type || getMimeTypeFromFilename(file.name);
  if (!isValidMimeType(mimeType)) {
    errors.push(`File type "${mimeType}" is not supported for "${file.name}"`);
  }

  // Check extension as fallback
  if (!mimeType && !isValidExtension(file.name)) {
    errors.push(`File extension for "${file.name}" is not supported`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validate multiple files for upload
 */
export function validateFiles(files: File[]): { valid: boolean; errors: string[]; validFiles: File[] } {
  const errors: string[] = [];
  const validFiles: File[] = [];

  // Check total number of files
  if (files.length > MAX_FILES_PER_UPLOAD) {
    errors.push(`Maximum ${MAX_FILES_PER_UPLOAD} files allowed per upload`);
    return { valid: false, errors, validFiles: [] };
  }

  // Validate each file
  for (const file of files) {
    const result = validateFile(file);
    if (result.valid) {
      validFiles.push(file);
    } else {
      errors.push(...result.errors);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    validFiles
  };
}

// ============================================================================
// String Validation
// ============================================================================

/**
 * Minimum title length
 */
export const MIN_TITLE_LENGTH = 3;

/**
 * Maximum title length
 */
export const MAX_TITLE_LENGTH = 200;

/**
 * Maximum description length
 */
export const MAX_DESCRIPTION_LENGTH = 2000;

/**
 * Validate title
 */
export function validateTitle(title: string): { valid: boolean; error?: string } {
  if (!title || typeof title !== 'string') {
    return { valid: false, error: 'Title is required' };
  }

  const trimmed = title.trim();

  if (trimmed.length < MIN_TITLE_LENGTH) {
    return { valid: false, error: `Title must be at least ${MIN_TITLE_LENGTH} characters` };
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    return { valid: false, error: `Title must be less than ${MAX_TITLE_LENGTH} characters` };
  }

  return { valid: true };
}

/**
 * Validate description
 */
export function validateDescription(description: string): { valid: boolean; error?: string } {
  if (!description) {
    return { valid: true }; // Description is optional
  }

  if (typeof description !== 'string') {
    return { valid: false, error: 'Description must be a string' };
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return { valid: false, error: `Description must be less than ${MAX_DESCRIPTION_LENGTH} characters` };
  }

  return { valid: true };
}

/**
 * Validate slug format
 */
export function validateSlug(slug: string): { valid: boolean; error?: string } {
  if (!slug || typeof slug !== 'string') {
    return { valid: false, error: 'Slug is required' };
  }

  // Slug should be lowercase alphanumeric with hyphens
  const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  if (!slugPattern.test(slug)) {
    return { valid: false, error: 'Slug must be lowercase alphanumeric with hyphens only' };
  }

  if (slug.length < 3) {
    return { valid: false, error: 'Slug must be at least 3 characters' };
  }

  if (slug.length > 100) {
    return { valid: false, error: 'Slug must be less than 100 characters' };
  }

  return { valid: true };
}

// ============================================================================
// ID Validation
// ============================================================================

/**
 * UUID regex pattern
 */
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * NanoID regex pattern (default length 21)
 */
const NANOID_PATTERN = /^[a-zA-Z0-9_-]{10,30}$/;

/**
 * Validate UUID format
 */
export function isValidUuid(id: string): boolean {
  return UUID_PATTERN.test(id);
}

/**
 * Validate NanoID format
 */
export function isValidNanoId(id: string): boolean {
  return NANOID_PATTERN.test(id);
}

/**
 * Validate upload ID
 */
export function validateUploadId(id: string): { valid: boolean; error?: string } {
  if (!id || typeof id !== 'string') {
    return { valid: false, error: 'Upload ID is required' };
  }

  if (!isValidUuid(id) && !isValidNanoId(id)) {
    return { valid: false, error: 'Invalid upload ID format' };
  }

  return { valid: true };
}

/**
 * Validate upload IDs array
 */
export function validateUploadIds(ids: string[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!Array.isArray(ids)) {
    return { valid: false, errors: ['Upload IDs must be an array'] };
  }

  if (ids.length === 0) {
    return { valid: false, errors: ['At least one upload ID is required'] };
  }

  if (ids.length > MAX_FILES_PER_UPLOAD) {
    errors.push(`Maximum ${MAX_FILES_PER_UPLOAD} uploads allowed per page`);
  }

  for (const id of ids) {
    const result = validateUploadId(id);
    if (!result.valid && result.error) {
      errors.push(result.error);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

// ============================================================================
// Page Validation
// ============================================================================

/**
 * Validate page creation request
 */
export function validatePageRequest(data: {
  title?: string;
  description?: string;
  uploadIds?: string[];
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Validate title
  if (data.title) {
    const titleResult = validateTitle(data.title);
    if (!titleResult.valid && titleResult.error) {
      errors.push(titleResult.error);
    }
  } else {
    errors.push('Title is required');
  }

  // Validate description
  if (data.description) {
    const descResult = validateDescription(data.description);
    if (!descResult.valid && descResult.error) {
      errors.push(descResult.error);
    }
  }

  // Validate upload IDs
  if (data.uploadIds) {
    const idsResult = validateUploadIds(data.uploadIds);
    if (!idsResult.valid) {
      errors.push(...idsResult.errors);
    }
  } else {
    errors.push('Upload IDs are required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

// ============================================================================
// Pagination Validation
// ============================================================================

/**
 * Default page size
 */
export const DEFAULT_PAGE_SIZE = 20;

/**
 * Maximum page size
 */
export const MAX_PAGE_SIZE = 100;

/**
 * Validate pagination parameters
 */
export function validatePagination(
  page?: number,
  limit?: number
): { valid: boolean; page: number; limit: number; error?: string } {
  const validPage = Math.max(1, Math.floor(page || 1));
  const validLimit = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Math.floor(limit || DEFAULT_PAGE_SIZE))
  );

  return {
    valid: true,
    page: validPage,
    limit: validLimit
  };
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Get MIME type from filename
 */
function getMimeTypeFromFilename(filename: string): string {
  const ext = '.' + filename.split('.').pop()?.toLowerCase();

  const mimeMap: Record<string, string> = {
    '.pdf': 'application/pdf',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    '.txt': 'text/plain',
    '.md': 'text/markdown'
  };

  return mimeMap[ext] || 'application/octet-stream';
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Sanitize string for safe display
 */
export function sanitizeString(str: string, maxLength: number = 1000): string {
  if (!str || typeof str !== 'string') return '';

  return str
    .slice(0, maxLength)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
}

/**
 * Escape HTML entities
 */
export function escapeHtml(str: string): string {
  const htmlEntities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  return str.replace(/[&<>"']/g, char => htmlEntities[char] || char);
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

/**
 * Validate URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Create validation result
 */
export function createValidationResult(
  valid: boolean,
  errors: string[] = []
): { valid: boolean; errors: string[] } {
  return { valid, errors };
}

export default {
  // File validation
  isValidMimeType,
  isValidExtension,
  isValidFileSize,
  validateFile,
  validateFiles,
  ALLOWED_MIME_TYPES,
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE,
  MAX_FILES_PER_UPLOAD,

  // String validation
  validateTitle,
  validateDescription,
  validateSlug,

  // ID validation
  isValidUuid,
  isValidNanoId,
  validateUploadId,
  validateUploadIds,

  // Page validation
  validatePageRequest,

  // Pagination validation
  validatePagination,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,

  // Utilities
  formatFileSize,
  sanitizeString,
  escapeHtml,
  isValidEmail,
  isValidUrl,
  createValidationResult
};
