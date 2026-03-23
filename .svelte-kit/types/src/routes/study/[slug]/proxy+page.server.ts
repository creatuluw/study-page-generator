// @ts-nocheck
// src/routes/study/[slug]/+page.server.ts
import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { db } from '$lib/server/database';

/**
 * Load function for study page
 * Fetches page data by slug and increments view count
 */
export const load = async ({ params }: Parameters<PageServerLoad>[0]) => {
	const { slug } = params;

	if (!slug || typeof slug !== 'string') {
		throw error(400, {
			message: 'Invalid page slug',
			code: 'INVALID_SLUG'
		});
	}

	// Fetch page from database
	const page = await db.pages.findBySlug(slug);

	if (!page) {
		throw error(404, {
			message: 'Study page not found',
			code: 'PAGE_NOT_FOUND'
		});
	}

	if (!page.isActive) {
		throw error(410, {
			message: 'This study page is no longer available',
			code: 'PAGE_INACTIVE'
		});
	}

	// Increment view count (async, don't wait)
	db.pages.incrementViewCount(slug).catch(err => {
		console.error('Failed to increment view count:', err);
	});

	// Parse content
	const content = page.content as {
		chapters: Array<{
			id: string;
			title: string;
			subtitle?: string;
			content: string;
			order?: number;
		}>;
		flashcards: Array<{
			id?: string;
			chapter?: string;
			question: string;
			answer: string;
		}>;
		learningObjectives?: string[];
		siteConfig?: {
			hero?: {
				tag?: string;
				title?: string;
				subtitleHeading?: string;
				description?: string;
				tags?: string[];
				actionCards?: Array<{
					icon: string;
					title: string;
					description?: string;
					href?: string;
				}>;
			};
			sectionHeader?: {
				title: string;
				subtitle?: string;
			};
			footer?: {
				title?: string;
				text?: string;
			};
			nav?: {
				logo?: string;
			};
			pageTitle?: string;
		};
		rawMarkdown?: string;
	};

	return {
		page: {
			id: page.id,
			slug: page.slug,
			title: page.title,
			description: page.description,
			templateVersion: page.templateVersion,
			viewCount: page.viewCount + 1, // Include the incremented count
			createdAt: page.createdAt.toISOString(),
			updatedAt: page.updatedAt.toISOString()
		},
		content: {
			chapters: content.chapters || [],
			flashcards: content.flashcards || [],
			learningObjectives: content.learningObjectives || [],
			siteConfig: content.siteConfig || getDefaultSiteConfig(page.title, page.description),
			rawMarkdown: content.rawMarkdown
		}
	};
};

/**
 * Get default site configuration
 */
function getDefaultSiteConfig(title: string, description: string | null) {
	return {
		hero: {
			tag: 'Study Material',
			title: title,
			subtitleHeading: 'Interactive Learning',
			description: description || 'Generated study materials',
			tags: ['Study', 'Learning']
		},
		sectionHeader: {
			title: 'Course Content'
		},
		footer: {
			title: title,
			text: 'Generated with Study Page Generator'
		},
		nav: {
			logo: 'Study Page'
		},
		pageTitle: `${title} - Study Page`
	};
}
