'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { readResult } from '@/utils/result-handoff'
import { useWizardToast } from '@/hooks/use-wizard-toast'
import { PageHeader } from '@/components/result/page-header'
import { ActionButtons } from '@/components/result/action-buttons'
import { ContentDisplay } from '@/components/result/content-display'
import { InfoMessage } from '@/components/result/info-message'
import { LoadingState } from '@/components/result/loading-state'

const subscribe = () => () => {}

function ResultContent() {
	const router = useRouter()
	const { success, error: toastError } = useWizardToast()
	const [isExporting, setIsExporting] = useState(false)

	// The text is handed over through sessionStorage (never the URL), so it is read, not decoded.
	const content = useSyncExternalStore(subscribe, readResult, () => '')

	// False while hydrating, so the empty server snapshot is never mistaken for "no content".
	const hydrated = useSyncExternalStore(subscribe, () => true, () => false)

	useEffect(() => {
		// Redirect to builder if no content
		if (hydrated && !content) {
			router.push('/builder')
		}
	}, [hydrated, content, router])

	const handleExportPDF = async () => {
		if (typeof window === 'undefined') return

		setIsExporting(true)
		try {
			const html2pdf = (await import('html2pdf.js')).default

			const element = document.getElementById('cover-letter-content')
			if (element) {
				const opt = {
					margin: 1,
					filename: 'cover-letter.pdf',
					image: { type: 'jpeg', quality: 0.98 },
					html2canvas: { scale: 2 },
					jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
				}

				await html2pdf().set(opt).from(element).save()
				success('Your magical PDF is ready for download!')
			}
		} catch (error) {
			toastError('The wizard failed to conjure your PDF!')
			console.error('Export error:', error)
		} finally {
			setIsExporting(false)
		}
	}

	const handleStartOver = () => {
		router.push('/builder')
	}

	const handleCopyToClipboard = async () => {
		try {
			await navigator.clipboard.writeText(content)
			success('Copied to your spellbook (clipboard)!')
		} catch (error) {
			toastError('The wizard could not copy your text!')
			console.error('Copy error:', error)
		}
	}

	if (!content) {
		return <LoadingState />
	}

	return (
		<div className="min-h-screen bg-gray-50 py-8">
			<div className="container mx-auto px-4 max-w-4xl">
				<PageHeader
					title="Your Generated Cover Letter"
					description="Review your AI-generated cover letter below."
				/>

				<ActionButtons
					isExporting={isExporting}
					onExportPDF={handleExportPDF}
					onCopyToClipboard={handleCopyToClipboard}
					onStartOver={handleStartOver}
				/>

				<ContentDisplay content={content} />

				<InfoMessage text="You can edit this content before using it. Remember to personalize it further if needed." />
			</div>
		</div>
	)
}

export default function ResultPage() {
	return <ResultContent />
}
