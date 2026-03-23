// src/hooks.server.ts
import type { Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';

// Rate limiting configuration
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 100;

// In-memory rate limit store (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

/**
 * Rate limiting hook
 * Limits requests per IP address
 */
const rateLimitHook: Handle = async ({ event, resolve }) => {
	// Skip rate limiting for static assets
	if (event.url.pathname.startsWith('/static/') ||
		event.url.pathname.startsWith('/_app/') ||
		event.url.pathname.match(/\.(js|css|png|jpg|ico|svg|woff|woff2)$/)) {
		return resolve(event);
	}

	const clientIp = event.getClientAddress();
	const key = `ratelimit:${clientIp}`;
	const now = Date.now();

	const record = rateLimitStore.get(key);

	if (!record || now > record.resetTime) {
		// Create new record
		rateLimitStore.set(key, {
			count: 1,
			resetTime: now + RATE_LIMIT_WINDOW_MS
		});
	} else {
		// Increment existing record
		record.count++;
		if (record.count > RATE_LIMIT_MAX_REQUESTS) {
			return new Response(
				JSON.stringify({
					error: 'Too many requests',
					message: 'Rate limit exceeded. Please try again later.'
				}),
				{
					status: 429,
					headers: { 'Content-Type': 'application/json' }
				}
			);
		}
	}

	// Clean up old entries periodically (simple garbage collection)
	if (Math.random() < 0.01) { // 1% chance on each request
		for (const [k, v] of rateLimitStore.entries()) {
			if (now > v.resetTime) {
				rateLimitStore.delete(k);
			}
		}
	}

	return resolve(event);
};

/**
 * Security headers hook
 * Adds security-related headers to responses
 */
const securityHeadersHook: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);

	// Add security headers
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('X-XSS-Protection', '1; mode=block');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

	// Content Security Policy for study pages
	if (event.url.pathname.startsWith('/study/')) {
		response.headers.set(
			'Content-Security-Policy',
			"default-src 'self'; " +
			"script-src 'self' 'unsafe-inline'; " +
			"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
			"font-src 'self' https://fonts.gstatic.com; " +
			"img-src 'self' data: blob:; " +
			"connect-src 'self'"
		);
	}

	return response;
};

/**
 * CORS hook for API routes
 * Handles CORS for API endpoints
 */
const corsHook: Handle = async ({ event, resolve }) => {
	// Handle preflight requests for API routes
	if (event.request.method === 'OPTIONS' && event.url.pathname.startsWith('/api/')) {
		return new Response(null, {
			status: 204,
			headers: {
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type, Authorization',
				'Access-Control-Max-Age': '86400'
			}
		});
	}

	const response = await resolve(event);

	// Add CORS headers to API responses
	if (event.url.pathname.startsWith('/api/')) {
		response.headers.set('Access-Control-Allow-Origin', '*');
		response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
		response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
	}

	return response;
};

/**
 * Request logging hook
 * Logs incoming requests for debugging
 */
const loggingHook: Handle = async ({ event, resolve }) => {
	const start = Date.now();
	const { method, url } = event.request;
	const pathname = event.url.pathname;

	// Log request start
	console.log(`[${new Date().toISOString()}] ${method} ${pathname} - Started`);

	const response = await resolve(event);

	// Log request completion
	const duration = Date.now() - start;
	console.log(
		`[${new Date().toISOString()}] ${method} ${pathname} - ` +
		`Completed: ${response.status} (${duration}ms)`
	);

	return response;
};

// Export hooks in sequence (order matters!)
export const handle: Handle = sequence(
	loggingHook,
	rateLimitHook,
	corsHook,
	securityHeadersHook
);
