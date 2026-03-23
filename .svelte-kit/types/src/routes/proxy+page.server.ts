// @ts-nocheck
// src/routes/+page.server.ts
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/database';

export const load = async ({ locals, cookies }: Parameters<PageServerLoad>[0]) => {
	// Get session info if available
	const sessionId = cookies.get('session_id');

	// Load recent public pages for showcase (optional feature)
	let recentPages = null;
	try {
		recentPages = await db.generatedPage.findMany({
			where: {
				isActive: true
			},
			take: 5,
			orderBy: {
				createdAt: 'desc'
			},
			select: {
				slug: true,
				title: true,
				description: true,
				createdAt: true,
				viewCount: true
			}
		});
	} catch (error) {
		// Database might not be initialized yet
		console.warn('Could not load recent pages:', error);
	}

	return {
		recentPages,
		sessionId,
		// Pass any feature flags or config
		config: {
			maxFileSize: 50 * 1024 * 1024, // 50MB
			allowedFileTypes: [
				'application/pdf',
				'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				'application/vnd.openxmlformats-officedocument.presentationml.presentation',
				'text/plain',
				'text/markdown'
			],
			maxFilesPerUpload: 10
		}
	};
};
