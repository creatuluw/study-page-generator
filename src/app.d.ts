/// <reference types="@sveltejs/kit" />

// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}

		interface Locals {
			userId?: string;
			session?: {
				id: string;
				userId: string;
				email?: string;
				createdAt: Date;
			};
		}

		interface PageData {
			[key: string]: unknown;
		}

		interface Error {
			message: string;
			code?: string;
			status?: number;
		}

		interface Platform {
			env?: Record<string, string>;
		}
	}
}

// Session interface for authentication
interface Session {
	id: string;
	userId: string;
	email?: string;
	createdAt: Date;
	expiresAt?: Date;
}

// User interface
interface User {
	id: string;
	email: string;
	createdAt: Date;
}

export {};
