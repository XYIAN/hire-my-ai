import { test } from 'node:test'
import assert from 'node:assert/strict'
import { RESULT_KEY, saveResult, readResult } from '../src/utils/result-handoff.ts'

function memoryStorage() {
	const map = new Map()
	return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), map }
}

test('text with literal percent signs and encoded-looking sequences round-trips unchanged', () => {
	const s = memoryStorage()
	const text = 'I grew revenue 40% in a year, and 100%25 of it was %E0%A4%A real.\n\nThanks & regards'
	saveResult(text, s)
	assert.equal(readResult(s), text)
	// The old code decoded twice; prove that would have thrown on this text.
	assert.throws(() => decodeURIComponent(text), URIError)
})

test('a long letter is stored whole and nothing is URL-encoded', () => {
	const s = memoryStorage()
	const text = 'word '.repeat(4000)
	saveResult(text, s)
	assert.equal(s.map.get(RESULT_KEY), text)
})

test('missing storage reads as empty', () => {
	assert.equal(readResult(memoryStorage()), '')
	assert.equal(readResult(null), '')
})

test('blocked or full storage keeps the paid result in memory instead of losing it', () => {
	const broken = {
		getItem() {
			throw new Error('blocked')
		},
		setItem() {
			throw new Error('full')
		},
	}
	assert.doesNotThrow(() => saveResult('generated letter', broken))
	assert.equal(readResult(broken), 'generated letter')
	// No storage at all (for example sessionStorage itself throws on access).
	saveResult('second letter', null)
	assert.equal(readResult(null), 'second letter')
	// A later successful save clears the fallback so it cannot shadow newer data.
	const ok = memoryStorage()
	saveResult('third', ok)
	assert.equal(readResult(memoryStorage()), '')
	assert.equal(readResult(ok), 'third')
})
