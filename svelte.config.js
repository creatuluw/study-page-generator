import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),

	kit: {
		adapter: adapter({
			// Node.js adapter options
			precompress: true,
			polyfillNode: false
		}),

		// Prerender options (for SEO)
		prerender: {
			entries: ['*']
		},

		// CSRF protection
		csrf: {
			checkOrigin: true
		},

		// Inline static assets for faster loading
		inlineStyleThreshold: 4096
	},

	// Vite plugin options
	vitePlugin: {
		inspector: {
			showModified: true
		}
	}
};

export default config;
