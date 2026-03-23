// src/lib/server/storage.ts
import { writeFile, readFile, unlink, mkdir, stat } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

/**
 * Storage configuration
 */
const STORAGE_CONFIG = {
  uploadDir: process.env.UPLOAD_DIR || './uploads',
  tempDir: process.env.TEMP_DIR || './temp',
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '52428800', 10), // 50MB default
  allowedMimeTypes: [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/markdown'
  ]
};

/**
 * Ensure storage directories exist
 */
export async function initializeStorage(): Promise<void> {
  const dirs = [STORAGE_CONFIG.uploadDir, STORAGE_CONFIG.tempDir];

  for (const dir of dirs) {
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true });
      console.log(`Created storage directory: ${dir}`);
    }
  }
}

/**
 * Generate a unique filename for storage
 */
export function generateUniqueFilename(originalName: string): string {
  const ext = path.extname(originalName);
  const uuid = randomUUID();
  return `${uuid}${ext}`;
}

/**
 * Get the full path for a file
 */
export function getFilePath(filename: string): string {
  return path.join(STORAGE_CONFIG.uploadDir, filename);
}

/**
 * Save a file to storage
 */
export async function saveFile(
  file: File | Buffer,
  filename: string
): Promise<{ path: string; size: number }> {
  await initializeStorage();

  const filePath = getFilePath(filename);

  let buffer: Buffer;

  if (file instanceof Buffer) {
    buffer = file;
  } else {
    // File is a Web File object
    const arrayBuffer = await file.arrayBuffer();
    buffer = Buffer.from(arrayBuffer);
  }

  // Check file size
  if (buffer.length > STORAGE_CONFIG.maxFileSize) {
    throw new Error(`File size exceeds maximum allowed: ${STORAGE_CONFIG.maxFileSize} bytes`);
  }

  await writeFile(filePath, buffer);

  return {
    path: filePath,
    size: buffer.length
  };
}

/**
 * Read a file from storage
 */
export async function readFileFromStorage(filename: string): Promise<Buffer> {
  const filePath = getFilePath(filename);

  if (!existsSync(filePath)) {
    throw new Error(`File not found: ${filename}`);
  }

  return readFile(filePath);
}

/**
 * Delete a file from storage
 */
export async function deleteFile(filename: string): Promise<boolean> {
  const filePath = getFilePath(filename);

  if (!existsSync(filePath)) {
    return false;
  }

  await unlink(filePath);
  return true;
}

/**
 * Check if a file exists
 */
export async function fileExists(filename: string): Promise<boolean> {
  const filePath = getFilePath(filename);
  return existsSync(filePath);
}

/**
 * Get file metadata
 */
export async function getFileMetadata(filename: string): Promise<{
  size: number;
  created: Date;
  modified: Date;
} | null> {
  const filePath = getFilePath(filename);

  if (!existsSync(filePath)) {
    return null;
  }

  const stats = await stat(filePath);

  return {
    size: stats.size,
    created: stats.birthtime,
    modified: stats.mtime
  };
}

/**
 * Validate file type
 */
export function validateFileType(mimeType: string): boolean {
  return STORAGE_CONFIG.allowedMimeTypes.includes(mimeType);
}

/**
 * Validate file size
 */
export function validateFileSize(size: number): boolean {
  return size > 0 && size <= STORAGE_CONFIG.maxFileSize;
}

/**
 * Get MIME type from filename extension
 */
export function getMimeTypeFromExtension(filename: string): string {
  const ext = path.extname(filename).toLowerCase();

  const mimeTypes: Record<string, string> = {
    '.pdf': 'application/pdf',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    '.txt': 'text/plain',
    '.md': 'text/markdown'
  };

  return mimeTypes[ext] || 'application/octet-stream';
}

/**
 * Get file extension from MIME type
 */
export function getExtensionFromMimeType(mimeType: string): string {
  const extensions: Record<string, string> = {
    'application/pdf': '.pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
    'text/plain': '.txt',
    'text/markdown': '.md'
  };

  return extensions[mimeType] || '';
}

/**
 * Create a temporary file for processing
 */
export async function createTempFile(
  content: string | Buffer,
  extension: string = '.tmp'
): Promise<string> {
  await initializeStorage();

  const tempFilename = `temp_${randomUUID()}${extension}`;
  const tempPath = path.join(STORAGE_CONFIG.tempDir, tempFilename);

  const buffer = typeof content === 'string'
    ? Buffer.from(content, 'utf-8')
    : content;

  await writeFile(tempPath, buffer);

  return tempPath;
}

/**
 * Clean up temporary files older than a specified age
 */
export async function cleanupTempFiles(maxAgeMs: number = 24 * 60 * 60 * 1000): Promise<number> {
  await initializeStorage();

  const now = Date.now();
  let deletedCount = 0;

  // This would require a directory listing implementation
  // For now, we'll just log that cleanup should be implemented
  console.log(`Temp file cleanup requested (max age: ${maxAgeMs}ms)`);

  return deletedCount;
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
 * Storage module export
 */
export const storage = {
  initialize: initializeStorage,
  saveFile,
  readFile: readFileFromStorage,
  deleteFile,
  exists: fileExists,
  getMetadata: getFileMetadata,
  validate: {
    fileType: validateFileType,
    fileSize: validateFileSize
  },
  utils: {
    generateUniqueFilename,
    getFilePath,
    getMimeTypeFromExtension,
    getExtensionFromMimeType,
    formatFileSize
  },
  temp: {
    create: createTempFile,
    cleanup: cleanupTempFiles
  },
  config: STORAGE_CONFIG
};

export default storage;
