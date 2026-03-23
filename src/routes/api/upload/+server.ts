// src/routes/api/upload/+server.ts
import type { RequestHandler } from '@sveltejs/kit';
import { json, error } from '@sveltejs/kit';
import { db } from '$lib/server/database';
import { storage } from '$lib/server/storage';
import { convertFile } from '$lib/server/conversion/converter';
import { convertPdfToMarkdown } from '$lib/server/conversion/pdf';
import { convertDocx } from '$lib/server/conversion/docx';
import { convertXLSX } from '$lib/server/conversion/xlsx';
import { convertPPTX } from '$lib/server/conversion/pptx';
import { generateUUID } from '$lib/utils/uuid';
import { UploadStatus } from '@prisma/client';

// Register converters
const converters = {
  'application/pdf': convertPdfToMarkdown,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': convertDocx,
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': convertXLSX,
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': convertPPTX,
};

// File size limit (50MB)
const MAX_FILE_SIZE = 50 * 1024 * 1024;

// Allowed MIME types
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/markdown'
];

/**
 * POST /api/upload
 * Handles file uploads and conversion
 */
export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    // Parse multipart form data
    const formData = await request.formData();
    const files = formData.getAll('files');
    const userId = formData.get('userId')?.toString() || locals.userId;

    if (!files || files.length === 0) {
      throw error(400, {
        message: 'No files provided',
        code: 'NO_FILES'
      });
    }

    // Limit number of files per request
    if (files.length > 10) {
      throw error(400, {
        message: 'Maximum 10 files allowed per request',
        code: 'TOO_MANY_FILES'
      });
    }

    const uploads = [];
    const errors = [];

    // Process each file
    for (const file of files) {
      if (!(file instanceof File)) {
        continue;
      }

      try {
        const result = await processFile(file, userId);
        uploads.push(result);
      } catch (err) {
        errors.push({
          filename: file.name,
          error: err instanceof Error ? err.message : 'Unknown error'
        });
      }
    }

    // Return results
    return json({
      success: uploads.length > 0,
      uploads: uploads,
      errors: errors.length > 0 ? errors : undefined,
      message: uploads.length > 0
        ? `Successfully uploaded ${uploads.length} file(s)`
        : 'All uploads failed'
    });

  } catch (err) {
    console.error('Upload error:', err);

    if (err instanceof Error && 'status' in err) {
      throw err;
    }

    throw error(500, {
      message: err instanceof Error ? err.message : 'Upload failed',
      code: 'UPLOAD_ERROR'
    });
  }
};

/**
 * Process a single file upload
 */
async function processFile(file: File, userId?: string) {
  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File "${file.name}" exceeds maximum size of 50MB`);
  }

  // Validate file type
  const mimeType = file.type || getMimeTypeFromFilename(file.name);
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new Error(`File type "${mimeType}" is not supported`);
  }

  // Generate unique filename
  const filename = generateUUID() + getExtension(file.name);

  // Read file content
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Save file to storage
  const { path: filePath, size } = await storage.saveFile(buffer, filename);

  // Create upload record in database
  const upload = await db.uploads.create({
    filename,
    originalName: file.name,
    mimeType,
    size,
    filePath,
    userId
  });

  // Start conversion process (async)
  convertUpload(upload.id, buffer, file.name, mimeType).catch(err => {
    console.error(`Conversion failed for upload ${upload.id}:`, err);
  });

  return {
    id: upload.id,
    filename: upload.filename,
    originalName: upload.originalName,
    mimeType: upload.mimeType,
    size: upload.size,
    status: upload.status,
    createdAt: upload.createdAt.toISOString()
  };
}

/**
 * Convert uploaded file to markdown
 */
async function convertUpload(
  uploadId: string,
  buffer: Buffer,
  filename: string,
  mimeType: string
): Promise<void> {
  try {
    // Mark as processing
    await db.uploads.updateStatus(uploadId, UploadStatus.PROCESSING);

    let result: { success: boolean; markdown?: string; error?: string };

    // Check for plain text files
    if (mimeType === 'text/plain' || mimeType === 'text/markdown') {
      const content = buffer.toString('utf-8');
      result = {
        success: true,
        markdown: content
      };
    } else {
      // Use appropriate converter
      const converter = converters[mimeType as keyof typeof converters];

      if (!converter) {
        throw new Error(`No converter available for type: ${mimeType}`);
      }

      result = await converter(buffer);
    }

    if (result.success && result.markdown) {
      // Update upload with converted content
      await db.uploads.markAsConverted(uploadId, result.markdown);
    } else {
      throw new Error(result.error || 'Conversion failed');
    }
  } catch (error) {
    console.error(`Conversion error for ${uploadId}:`, error);
    await db.uploads.markAsFailed(uploadId);
  }
}

/**
 * Get MIME type from filename
 */
function getMimeTypeFromFilename(filename: string): string {
  const ext = '.' + filename.split('.').pop()?.toLowerCase();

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
 * Get file extension from filename
 */
function getExtension(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  return ext ? '.' + ext : '';
}

/**
 * GET /api/upload
 * List uploads for the current user
 */
export const GET: RequestHandler = async ({ url, locals }) => {
  try {
    const userId = url.searchParams.get('userId') || locals.userId;
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    if (!userId) {
      throw error(401, {
        message: 'Authentication required',
        code: 'UNAUTHORIZED'
      });
    }

    const uploads = await db.uploads.findByUserId(userId);

    // Apply pagination
    const paginatedUploads = uploads.slice(offset, offset + limit);

    return json({
      success: true,
      uploads: paginatedUploads.map(upload => ({
        id: upload.id,
        filename: upload.filename,
        originalName: upload.originalName,
        mimeType: upload.mimeType,
        size: upload.size,
        status: upload.status,
        createdAt: upload.createdAt.toISOString(),
        updatedAt: upload.updatedAt.toISOString()
      })),
      total: uploads.length,
      limit,
      offset
    });
  } catch (err) {
    console.error('List uploads error:', err);

    if (err instanceof Error && 'status' in err) {
      throw err;
    }

    throw error(500, {
      message: 'Failed to list uploads',
      code: 'LIST_ERROR'
    });
  }
};

/**
 * DELETE /api/upload
 * Delete an upload
 */
export const DELETE: RequestHandler = async ({ request, locals }) => {
  try {
    const body = await request.json();
    const { uploadId } = body;

    if (!uploadId) {
      throw error(400, {
        message: 'Upload ID is required',
        code: 'MISSING_ID'
      });
    }

    // Get upload to verify ownership
    const upload = await db.uploads.findById(uploadId);

    if (!upload) {
      throw error(404, {
        message: 'Upload not found',
        code: 'NOT_FOUND'
      });
    }

    // Check ownership (if user authentication is enabled)
    if (locals.userId && upload.userId && upload.userId !== locals.userId) {
      throw error(403, {
        message: 'You do not have permission to delete this upload',
        code: 'FORBIDDEN'
      });
    }

    // Delete file from storage
    await storage.deleteFile(upload.filename);

    // Delete from database
    await db.uploads.delete(uploadId);

    return json({
      success: true,
      message: 'Upload deleted successfully'
    });
  } catch (err) {
    console.error('Delete upload error:', err);

    if (err instanceof Error && 'status' in err) {
      throw err;
    }

    throw error(500, {
      message: 'Failed to delete upload',
      code: 'DELETE_ERROR'
    });
  }
};
