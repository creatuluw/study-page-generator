// src/routes/api/pages/+server.ts
import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { db } from '$lib/server/database';

/**
 * GET /api/pages
 * List all generated pages
 * Query params:
 * - userId: Filter by user ID
 * - limit: Maximum number of results (default: 20)
 * - offset: Pagination offset (default: 0)
 * - includeInactive: Include inactive pages (default: false)
 */
export const GET: RequestHandler = async ({ url, locals }) => {
	try {
		// Parse query parameters
		const userId = url.searchParams.get('userId') || undefined;
		const limit = Math.min(parseInt(url.searchParams.get('limit') || '20'), 100);
		const offset = parseInt(url.searchParams.get('offset') || '0');
		const includeInactive = url.searchParams.get('includeInactive') === 'true';

		// Build where clause
		const where: Record<string, any> = {};

		if (userId) {
			where.userId = userId;
		}

		if (!includeInactive) {
			where.isActive = true;
		}

		// Fetch pages from database
		const pages = await db.pages.findMany({
			where: Object.keys(where).length > 0 ? where : undefined,
			take: limit,
			skip: offset,
			orderBy: { createdAt: 'desc' },
			select: {
				id: true,
				slug: true,
				title: true,
				description: true,
				viewCount: true,
				isActive: true,
				createdAt: true,
				updatedAt: true,
				userId: true
			}
		});

		// Get total count for pagination
		const total = await db.pages.count({
			where: Object.keys(where).length > 0 ? where : undefined
		});

		// Return response
		return json({
			success: true,
			pages: pages.map(page => ({
				id: page.id,
				slug: page.slug,
				title: page.title,
				description: page.description,
				viewCount: page.viewCount,
				isActive: page.isActive,
				createdAt: page.createdAt.toISOString(),
				updatedAt: page.updatedAt.toISOString(),
				userId: page.userId
			})),
			total,
			limit,
			offset
		});

	} catch (error) {
		console.error('Error fetching pages:', error);

		return json(
			{
				success: false,
				error: 'Failed to fetch pages',
				pages: [],
				total: 0,
				limit: 20,
				offset: 0
			},
			{ status: 500 }
		);
	}
};

/**
 * POST /api/pages
 * Create a new page directly (without generation)
 * This is an alternative to /api/generate for manual page creation
 */
export const POST: RequestHandler = async ({ request, locals }) => {
	try {
		const body = await request.json();

		// Validate required fields
		if (!body.title || !body.content) {
			return json(
				{
					success: false,
					error: 'Missing required fields: title, content'
				},
				{ status: 400 }
			);
		}

		// Generate slug from title
		const baseSlug = body.title
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '')
			.slice(0, 50);

		// Add random suffix for uniqueness
		const randomSuffix = Math.random().toString(36).substring(2, 8);
		const slug = `${baseSlug}-${randomSuffix}`;

		// Check if slug already exists
		const existingPage = await db.pages.findBySlug(slug);
		if (existingPage) {
			// Generate a new slug with timestamp
			const timestamp = Date.now().toString(36);
			const newSlug = `${baseSlug}-${timestamp}`;
			body.slug = newSlug;
		}

		// Create page
		const page = await db.pages.create({
			slug,
			title: body.title,
			description: body.description || '',
			content: body.content,
			uploadIds: body.uploadIds || [],
			userId: body.userId || locals.userId,
			templateVersion: body.templateVersion || '1.0'
		});

		// Return created page
		const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

		return json({
			success: true,
			pageId: page.id,
			slug: page.slug,
			url: `${baseUrl}/study/${page.slug}`,
			title: page.title,
			description: page.description,
			createdAt: page.createdAt.toISOString()
		});

	} catch (error) {
		console.error('Error creating page:', error);

		return json(
			{
				success: false,
				error: error instanceof Error ? error.message : 'Failed to create page'
			},
			{ status: 500 }
		);
	}
};

/**
 * DELETE /api/pages
 * Delete a page by ID
 * Query params:
 * - id: Page ID to delete
 */
export const DELETE: RequestHandler = async ({ url }) => {
	try {
		const id = url.searchParams.get('id');

		if (!id) {
			return json(
				{
					success: false,
					error: 'Missing required parameter: id'
				},
				{ status: 400 }
			);
		}

		// Delete page
		await db.pages.delete(id);

		return json({
			success: true,
			message: 'Page deleted successfully'
		});

	} catch (error) {
		console.error('Error deleting page:', error);

		return json(
			{
				success: false,
				error: 'Failed to delete page'
			},
			{ status: 500 }
		);
	}
};
