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

// If sessionStorage is blocked or full, the text is kept here so a client-side navigation from
// /builder to /result still works. It does not survive a reload, which is the best we can do.
let memoryFallback = ''

export function saveResult(content: string, storage: StorageLike | null = session()): void {
	try {
		if (!storage) throw new Error('no storage')
		storage.setItem(RESULT_KEY, content)
		memoryFallback = ''
	} catch {
		memoryFallback = content
	}
}

export function readResult(storage: StorageLike | null = session()): string {
	try {
		return storage?.getItem(RESULT_KEY) || memoryFallback
	} catch {
		return memoryFallback
	}
}
