declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}

	interface Window {
		fbq?: (...args: unknown[]) => void;
		_fbq?: unknown[];
	}
}

export {};
