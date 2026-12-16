import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { PlainText } from '../src/components/result/plain-text.ts'

const render = (content) => renderToStaticMarkup(createElement(PlainText, { content }))

test('markup in generated text is shown as literal text, not parsed', () => {
	const html = render('<img src=x onerror=alert(1)>')
	assert.ok(!html.includes('<img'), html)
	assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'), html)
})

test('angle-bracket placeholders such as <Hiring Manager> are not swallowed', () => {
	const html = render('Dear <Hiring Manager>,')
	assert.ok(html.includes('Dear &lt;Hiring Manager&gt;,'), html)
})

test('line breaks are kept with CSS instead of injected <br> tags', () => {
	const html = render('one\ntwo')
	assert.ok(html.includes('white-space:pre-line'), html)
	assert.ok(html.includes('one\ntwo'), html)
	assert.ok(!html.includes('<br'), html)
})
