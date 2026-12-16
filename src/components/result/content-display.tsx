import { Card } from 'primereact/card'
import { PlainText } from './plain-text'

interface ContentDisplayProps {
	content: string
}

export function ContentDisplay({ content }: ContentDisplayProps) {
	return (
		<Card className="shadow-lg">
			<div id="cover-letter-content" className="prose prose-lg max-w-none">
				<PlainText content={content} />
			</div>
		</Card>
	)
}
