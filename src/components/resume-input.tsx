'use client'

import { InputTextarea } from 'primereact/inputtextarea'
import { useEffect, useRef, useCallback, useSyncExternalStore } from 'react'
import { storageUtils } from '@/utils/storage'

interface ResumeInputProps {
	value: string
	onChange: (value: string) => void
}

const subscribeNever = () => () => {}

export function ResumeInput({ value, onChange }: ResumeInputProps) {
	// False on the server and during hydration, true in the browser after it:
	// the saved resume lives in localStorage, so show the placeholder until then.
	const isClient = useSyncExternalStore(
		subscribeNever,
		() => true,
		() => false
	)
	const isLoading = !isClient
	const hasLoadedSaved = useRef(false)

	useEffect(() => {
		// Load saved resume on component mount only once
		if (hasLoadedSaved.current) return
		hasLoadedSaved.current = true
		const savedResume = storageUtils.getResume()
		if (savedResume && savedResume !== value) {
			onChange(savedResume)
		}
	}, [onChange, value])

	const handleResumeChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
		const newValue = e.target.value
		onChange(newValue)
		storageUtils.saveResume(newValue)
	}, [onChange])

	if (isLoading) {
		return (
			<div className="w-full">
				<label className="block text-sm font-medium text-gray-700 mb-2">
					Resume
				</label>
				<div className="w-full h-32 bg-gray-100 animate-pulse rounded"></div>
			</div>
		)
	}

	return (
		<div className="w-full">
			<label className="block text-sm font-medium text-gray-700 mb-2">
				Resume
			</label>
			<InputTextarea
				value={value}
				onChange={handleResumeChange}
				placeholder="Paste your resume here... Include your experience, skills, education, and any relevant information that would help create a tailored cover letter."
				rows={8}
				maxLength={12000}
				className="w-full"
				autoResize
			/>
			<p className="text-xs text-gray-500 mt-1">
				Your resume is automatically saved and will be loaded next time you visit.
			</p>
		</div>
	)
} 