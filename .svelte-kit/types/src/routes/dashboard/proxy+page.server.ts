// @ts-nocheck
// src/routes/dashboard/+page.server.ts
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/database';
import { error } from '@sveltejs/kit';

export const load = async ({ locals, cookies }: Parameters<PageServerLoad>[0]) => {
	// Get session info if available
	const sessionId = cookies.get('session_id');

	// In a real app, you would get the user ID from the session
	// For now, we'll use a placeholder or get from locals if set
	const userId = locals.userId as string | undefined;

	// Load user's pages
	let userPages = null;
	let userUploads = null;
	let recentActivity = null;

	try {
		if (userId) {
			// Load user's pages
			userPages = await db.pages.findByUserId(userId);

			// Load user's uploads
			userUploads = await db.uploads.findByUserId(userId);
		}

		// Load recent public pages for showcase
		recentActivity = await db.pages.findPublic(10);
	} catch (err) {
		console.warn('Could not load dashboard data:', err);
		// Don't throw - allow the dashboard to load with empty data
	}

	// Calculate statistics
	const stats = {
		totalPages: userPages?.length || 0,
		totalUploads: userUploads?.length || 0,
		totalViews: userPages?.reduce((sum, page) => sum + page.viewCount, 0) || 0,
		// Pages created in the last 7 days
		recentPages: userPages?.filter(page => {
			const weekAgo = new Date();
			weekAgo.setDate(weekAgo.getDate() - 7);
			return new Date(page.createdAt) > weekAgo;
		}).length || 0
	};

	// Group pages by status
	const pagesByStatus = {
		active: userPages?.filter(page => page.isActive) || [],
		inactive: userPages?.filter(page => !page.isActive) || []
	};

	// Group uploads by status
	const uploadsByStatus = {
		pending: userUploads?.filter(upload => upload.status === 'PENDING') || [],
		processing: userUploads?.filter(upload => upload.status === 'PROCESSING') || [],
		converted: userUploads?.filter(upload => upload.status === 'CONVERTED') || [],
		failed: userUploads?.filter(upload => upload.status === 'FAILED') || []
	};

	return {
		sessionId,
		userId,
		userPages: userPages || [],
		userUploads: userUploads || [],
		recentActivity: recentActivity || [],
		stats,
		pagesByStatus,
		uploadsByStatus,
		// Feature flags
		features: {
			maxPagesPerUser: 100,
			maxUploadsPerPage: 10,
			maxFileSize: 50 * 1024 * 1024, // 50MB
			allowedFileTypes: [
				'application/pdf',
				'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				'application/vnd.openxmlformats-officedocument.presentationml.presentation',
				'text/plain',
				'text/markdown'
			]
		}
	};
};
