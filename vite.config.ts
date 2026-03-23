import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],

	// Server configuration
	server: {
		port: 5173,
		host: true,
		strictPort: false
	},

	// Build configuration
	build: {
		target: 'esnext',
		minify: 'esbuild',
		sourcemap: true
	},

	// Optimize dependencies
	optimizeDeps: {
		include: ['marked', 'mammoth', 'xlsx']
	}
});
