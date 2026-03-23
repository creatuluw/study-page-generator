// src/routes/api/generate/+server.ts
import type { RequestHandler } from './$types';
import { json, error } from '@sveltejs/kit';
import { db } from '$lib/server/database';
import { storage } from '$lib/server/storage';
import { buildPage, savePage } from '$lib/generators/page-builder';
import { generateSlug } from '$lib/utils/slugify';
import { generateUUID } from '$lib/utils/uuid';
import { convertFile } from '$lib/server/conversion/converter';
import { readFileFromStorage, validateFileType } from '$lib/server/storage';

/**
 * POST /api/generate
 * Generate a study page from uploaded files
 *
 * Request body:
 * - uploadIds: string[] - Array of upload IDs to include
 * - title: string - Title for the generated page
 * - description?: string - Optional description
 *
 * Response:
 * - success: boolean
 * - slug: string - URL slug for the generated page
 * - url: string - Full URL to the page
 * - pageId: string - ID of the generated page
 */
export const POST: RequestHandler = async ({ request, locals, platform }) => {
  try {
    // Parse request body
    const body = await request.json();
    const { uploadIds, title, description, userId } = body;

    // Validate required fields
    if (!uploadIds || !Array.isArray(uploadIds) || uploadIds.length === 0) {
      throw error(400, 'uploadIds must be a non-empty array');
    }

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      throw error(400, 'title is required');
    }

    // Validate upload IDs
    for (const id of uploadIds) {
      if (typeof id !== 'string' || id.trim().length === 0) {
        throw error(400, 'All uploadIds must be non-empty strings');
      }
    }

    // Fetch uploads from database
    const uploads = await db.uploads.findByIds(uploadIds);

    if (!uploads || uploads.length === 0) {
      throw error(404, 'No uploads found for the provided IDs');
    }

    // Check if all requested uploads exist
    const foundIds = uploads.map(u => u.id);
    const missingIds = uploadIds.filter(id => !foundIds.includes(id));

    if (missingIds.length > 0) {
      throw error(404, `Uploads not found: ${missingIds.join(', ')}`);
    }

    // Verify all uploads are converted
    const pendingUploads = uploads.filter(u => u.status !== 'CONVERTED');
    if (pendingUploads.length > 0) {
      const pendingNames = pendingUploads.map(u => u.originalName).join(', ');
      throw error(400, `Some files are not yet converted: ${pendingNames}`);
    }

    // Build page content from uploads
    const pageData = await buildPage(uploadIds, {
      title: title.trim(),
      description: description?.trim() || undefined,
      userId: userId || locals?.session?.userId || undefined
    });

    // Generate unique slug
    const slug = generateSlug(title.trim());

    // Save page to database
    const page = await savePage(pageData, userId || locals?.session?.userId);

    // Construct response URL
    const baseUrl = process.env.BASE_URL ||
      (process.env.NODE_ENV === 'production'
        ? 'https://your-domain.com'
        : 'http://localhost:5173');
    const pageUrl = `${baseUrl}/study/${slug}`;

    // Return success response
    return json({
      success: true,
      slug: page.slug,
      url: pageUrl,
      pageId: page.id
    });

  } catch (err) {
    console.error('Generation error:', err);

    // Handle known errors
    if (err && typeof err === 'object' && 'status' in err) {
      throw err; // Re-throw SvelteKit errors
    }

    // Handle unexpected errors
    throw error(500, err instanceof Error ? err.message : 'Failed to generate page');
  }
};

/**
 * OPTIONS /api/generate
 * Handle CORS preflight requests
 */
export const OPTIONS: RequestHandler = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400'
    }
  });
};
