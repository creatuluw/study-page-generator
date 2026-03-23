// src/lib/types/upload.ts

/**
 * Upload status enum values
 * Matches Prisma schema UploadStatus enum
 */
export type UploadStatus = 'PENDING' | 'PROCESSING' | 'CONVERTED' | 'FAILED';

/**
 * Upload entity
 * Represents an uploaded file in the system
 */
export interface Upload {
  /** Unique identifier */
  id: string;
  /** Associated user ID (optional) */
  userId?: string | null;
  /** Stored filename (UUID-based) */
  filename: string;
  /** Original filename from user */
  originalName: string;
  /** MIME type of the file */
  mimeType: string;
  /** File size in bytes */
  size: number;
  /** Current processing status */
  status: UploadStatus;
  /** Server-side file path */
  filePath: string;
  /** Converted markdown content */
  markdownContent?: string | null;
  /** Creation timestamp */
  createdAt: Date;
  /** Last update timestamp */
  updatedAt: Date;
}

/**
 * Upload request payload
 * Used when creating a new upload
 */
export interface UploadRequest {
  /** File to upload */
  file: File;
  /** Optional user ID */
  userId?: string;
  /** Custom filename */
  filename?: string;
}

/**
 * Upload response
 * Returned after successful upload
 */
export interface UploadResponse {
  /** Upload ID */
  id: string;
  /** Original filename */
  originalName: string;
  /** MIME type */
  mimeType: string;
  /** File size in bytes */
  size: number;
  /** Upload status */
  status: UploadStatus;
  /** Upload timestamp */
  createdAt: string;
}

/**
 * Upload error response
 * Returned when upload fails
 */
export interface UploadError {
  /** Error code */
  code: 'FILE_TOO_LARGE' | 'INVALID_TYPE' | 'UPLOAD_FAILED' | 'CONVERSION_FAILED';
  /** Error message */
  message: string;
  /** Additional details */
  details?: string;
}

/**
 * Batch upload response
 * Returned after multiple file uploads
 */
export interface BatchUploadResponse {
  /** Successfully uploaded files */
  uploads: UploadResponse[];
  /** Failed uploads */
  errors: Array<{
    filename: string;
    error: UploadError;
  }>;
  /** Total processing time in ms */
  processingTime: number;
}

/**
 * File validation result
 */
export interface FileValidation {
  /** Whether the file is valid */
  valid: boolean;
  /** Validation errors if any */
  errors: string[];
  /** File metadata */
  metadata?: {
    name: string;
    size: number;
    type: string;
    lastModified: Date;
  };
}

/**
 * Upload progress event
 * Used for tracking upload progress
 */
export interface UploadProgress {
  /** Upload ID */
  uploadId: string;
  /** Current progress (0-100) */
  progress: number;
  /** Bytes uploaded */
  bytesUploaded: number;
  /** Total bytes */
  totalBytes: number;
  /** Current status */
  status: 'uploading' | 'processing' | 'complete' | 'error';
  /** Error message if failed */
  error?: string;
}

/**
 * Supported file types for upload
 */
export const SUPPORTED_FILE_TYPES: Record<string, string[]> = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'text/plain': ['.txt'],
  'text/markdown': ['.md']
};

/**
 * Get file extension from MIME type
 */
export function getExtensionFromMimeType(mimeType: string): string {
  const extensions = SUPPORTED_FILE_TYPES[mimeType];
  return extensions?.[0] || '';
}

/**
 * Get MIME type from filename
 */
export function getMimeTypeFromFilename(filename: string): string | null {
  const ext = '.' + filename.split('.').pop()?.toLowerCase();
  for (const [mime, extensions] of Object.entries(SUPPORTED_FILE_TYPES)) {
    if (extensions.includes(ext)) {
      return mime;
    }
  }
  return null;
}

/**
 * Check if a MIME type is supported
 */
export function isMimeTypeSupported(mimeType: string): boolean {
  return mimeType in SUPPORTED_FILE_TYPES;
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
 * Default upload limits
 */
export const UPLOAD_LIMITS = {
  /** Maximum file size in bytes (50MB) */
  maxFileSize: 50 * 1024 * 1024,
  /** Maximum number of files per batch */
  maxFilesPerBatch: 10,
  /** Allowed MIME types */
  allowedMimeTypes: Object.keys(SUPPORTED_FILE_TYPES),
  /** Allowed file extensions */
  allowedExtensions: Object.values(SUPPORTED_FILE_TYPES).flat()
};
