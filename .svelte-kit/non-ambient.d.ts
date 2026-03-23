
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	type MatcherParam<M> = M extends (param : string) => param is (infer U extends string) ? U : string;

	export interface AppTypes {
		RouteId(): "/" | "/api" | "/api/generate" | "/api/pages" | "/api/upload" | "/dashboard" | "/study" | "/study/[slug]";
		RouteParams(): {
			"/study/[slug]": { slug: string }
		};
		LayoutParams(): {
			"/": { slug?: string };
			"/api": Record<string, never>;
			"/api/generate": Record<string, never>;
			"/api/pages": Record<string, never>;
			"/api/upload": Record<string, never>;
			"/dashboard": Record<string, never>;
			"/study": { slug?: string };
			"/study/[slug]": { slug: string }
		};
		Pathname(): "/" | "/api/generate" | "/api/pages" | "/api/upload" | "/dashboard" | `/study/${string}` & {};
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): "/index.html" | "/script.js" | "/style.css" | string & {};
	}
}