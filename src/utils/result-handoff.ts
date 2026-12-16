// Hands the generated text from /builder to /result without putting it in the URL.
// Kept free of imports so the node test runner can load it directly.

export const RESULT_KEY = 'hire-my-ai-result'

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function session(): StorageLike | null {
	try {
		return typeof window === 'undefined' ? null : window.sessionStorage
	} catch {
		return null
	}
}

export function saveResult(content: string, storage: StorageLike | null = session()): void {
	try {
		storage?.setItem(RESULT_KEY, content)
	} catch {
		// Storage can be full or blocked; the result page then sends the user back to the builder.
	}
}

export function readResult(storage: StorageLike | null = session()): string {
	try {
		return storage?.getItem(RESULT_KEY) ?? ''
	} catch {
		return ''
	}
}
