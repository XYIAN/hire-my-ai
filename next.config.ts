import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
	serverExternalPackages: ['openai'],
	images: {
		unoptimized: true,
	},
}

export default nextConfig
