import { createElement } from 'react'

/** Renders model output as literal text: no HTML parsing, line breaks kept by CSS. */
export function PlainText({ content }: { content: string }) {
	return createElement('div', { style: { whiteSpace: 'pre-line' } }, content)
}
