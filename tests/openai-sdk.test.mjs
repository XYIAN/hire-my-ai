/**
 * Runs the handler with the real `openai` SDK pointed at a stub HTTP server on
 * 127.0.0.1. Nothing here reaches api.openai.com: the client is always built
 * with the stub's base URL. This is what catches an SDK major changing the
 * request shape, the response shape or the error `status` the handler reads.
 */
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { after, before, test } from 'node:test'

import OpenAI from 'openai'

import { createGenerateHandler, DEFAULT_MODEL, LIMITS } from '../netlify/functions/generate.mjs'
import { createMemoryStore, silentLog } from './helpers.mjs'

const SITE = 'https://hire-my-ai.netlify.app'
const FAKE_KEY = 'sk-test-not-a-real-key'
const VALID = { resume: 'Ten years of React.', jobPosting: 'Senior engineer wanted.' }

let server
let baseURL
let received = []
let nextReply

before(async () => {
	server = createServer((req, res) => {
		let body = ''
		req.on('data', (chunk) => (body += chunk))
		req.on('end', () => {
			received.push({ method: req.method, url: req.url, authorization: req.headers.authorization, body: JSON.parse(body || 'null') })
			res.writeHead(nextReply.status, { 'content-type': 'application/json' })
			res.end(JSON.stringify(nextReply.body))
		})
	})
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
	baseURL = `http://127.0.0.1:${server.address().port}/v1`
})

after(() => new Promise((resolve) => server.close(resolve)))

function run(reply) {
	received = []
	nextReply = reply
	const handler = createGenerateHandler({
		env: { OPENAI_API_KEY: FAKE_KEY },
		getOpenAI: (apiKey) => new OpenAI({ apiKey, baseURL, timeout: LIMITS.openAiTimeoutMs, maxRetries: 0 }),
		getRateLimitStore: () => createMemoryStore(),
		now: () => new Date('2026-12-15T10:00:00Z'),
		log: silentLog,
	})
	const request = new Request(`${SITE}/api/generate`, {
		method: 'POST',
		headers: { 'content-type': 'application/json', origin: SITE },
		body: JSON.stringify(VALID),
	})
	return handler(request, { ip: '203.0.113.7' })
}

const upstreamError = (status) => ({ status, body: { error: { message: 'upstream detail', type: 'x', code: 'y' } } })

test('real SDK: sends one chat completion request and returns its content', async () => {
	const response = await run({
		status: 200,
		body: { id: 'chatcmpl-1', object: 'chat.completion', choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: 'Dear team' } }] },
	})
	assert.equal(response.status, 200)
	assert.deepEqual(JSON.parse(await response.text()), { content: 'Dear team' })

	assert.equal(received.length, 1)
	const [call] = received
	assert.equal(call.method, 'POST')
	assert.equal(call.url, '/v1/chat/completions')
	assert.equal(call.authorization, `Bearer ${FAKE_KEY}`)
	assert.equal(call.body.model, DEFAULT_MODEL)
	assert.equal(call.body.max_completion_tokens, LIMITS.maxOutputTokens)
	assert.equal(call.body.stream, false)
	assert.deepEqual(call.body.messages.map((m) => m.role), ['system', 'user'])
})

test('real SDK: an upstream 429 becomes 429 without the upstream detail, and is not retried', async () => {
	const response = await run(upstreamError(429))
	assert.equal(response.status, 429)
	assert.deepEqual(JSON.parse(await response.text()), { error: 'Failed to generate content' })
	assert.equal(received.length, 1)
})

test('real SDK: other upstream errors become 502 and are not retried', async () => {
	for (const status of [400, 401, 404, 500]) {
		const response = await run(upstreamError(status))
		assert.equal(response.status, 502, String(status))
		assert.deepEqual(JSON.parse(await response.text()), { error: 'Failed to generate content' })
		assert.equal(received.length, 1, String(status))
	}
})
