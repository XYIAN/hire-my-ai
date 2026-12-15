# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Wired the generate function into the Netlify deploy: `netlify.toml` sets the functions directory to `netlify/functions`, and the function serves `/api/generate` through `config.path`. The `/api/*` redirect to a function that did not exist is removed.

### Documentation

- README: the API is the Netlify function, not `src/app/api` routes; documented the environment variables, Node 26, `netlify dev`, the security design, and that the function is not yet wired into the Netlify deploy. Added `.env.example`.

### Changed

- Pinned Node 26 in `.nvmrc`, set `engines.node` to `>=24`, and moved `@types/node` to 26.
- Upgraded to Next.js 16.5 and React 19.3 (`eslint-config-next` 16, `@netlify/plugin-nextjs` 5.16). `npm run lint` now runs `eslint .` with the native flat config, since `next lint` no longer exists. Removed the `postcss` override, which Next 16 does not need.
- Upgraded ESLint to 10.17 and TypeScript to 6.0.
- Added a GitHub Actions workflow (`npm ci`, lint, typecheck, test, build on the Node version in `.nvmrc`), an `npm run typecheck` script, and a weekly grouped Dependabot config.
- Removed the catch-all `/* -> /index.html` redirect from `netlify.toml`: it is single-page-app configuration and the Next.js runtime serves every route itself.
- The result page reads its content from the URL during render, and the resume field loads the saved resume without setting state inside an effect (new React hooks lint rules).

### Security

- Cleared the remaining `npm audit` findings (now 0): `openai` 7, `zod` 4 with `@hookform/resolvers` 7, and Tailwind 4.1.18 (the last 4.1 patch), whose build tool no longer depends on `tar`. Tailwind is pinned to 4.1.x.
- Added tests that run the generate handler with the real `openai` SDK against a local stub server.
- Locked down the OpenAI generate function (`netlify/functions/generate.mjs`): no wildcard CORS; only the production origin, this site's Netlify deploy previews, and localhost under `netlify dev` are accepted.
- Added a server-side daily rate limit in Netlify Blobs (10 requests per visitor, an IPv6 /64 counting as one, and 200 site-wide per UTC day), counted before OpenAI is called. The 11th request gets 429 with `Retry-After`. If the counter store is unavailable the function returns 503 and does not call OpenAI.
- Capped input (64 KB body, 12,000-character resume, 8,000-character job posting) and output (1,000 tokens); `tone` and `type` accept known values only.
- The model is a server setting (`OPENAI_MODEL`, default `gpt-6-luna`); `gpt-3.5-turbo` is no longer used.
- Removed `OPENAI_API_KEY` from the `env` block in `next.config.ts`, which makes a value available to client bundles.
- Netlify builds on Node 26 (`NODE_VERSION`): the rate-limit store (`@netlify/blobs` 11) needs Node 22.12 or newer.
- The builder page shows the server's reason for a 429 or 413, and the inputs carry the same length limits as the server.
- Removed the function's separate `package.json` (it asked for `openai` ^4 with no lockfile); the function now uses the root lockfile.

## [1.0.1] - 2024-12-19

### Fixed

- Fixed Netlify deployment issues with Next.js 15+ App Router
- Updated Netlify configuration to properly serve static files from standalone build
- Corrected publish directory path for Netlify deployment
- Added proper redirects for API routes and static pages

## [1.0.0] - 2024-12-19

### Added

- **AI-Powered Content Generation**: Generate tailored cover letters, email responses, and outreach messages using OpenAI's GPT-3.5 API
- **Multiple Content Types**: Support for cover letters, email responses, and cold outreach messages
- **PrimeReact UI Components**: Beautiful, accessible UI using PrimeReact with Lara Dark Amber theme
- **Resume Storage**: Automatic localStorage saving and loading of user resumes
- **Usage Tracking**: Daily limit of 10 generations with automatic reset
- **Wizard-Themed Experience**: Magical toast notifications with sound effects and wizard-themed messaging
- **PDF Export**: Export generated content as PDF using html2pdf.js
- **Copy to Clipboard**: Easy copying of generated content
- **Mobile-First Design**: Fully responsive design that works on all devices
- **SplitButton Interface**: Intuitive interface with dropdown options for different content types
- **Loading Overlay**: Wizard-themed loading spinner during content generation
- **TypeScript Support**: Full type safety throughout the application
- **Netlify Deployment**: Optimized for Netlify deployment with proper configuration

### Features

- **Cover Letter Generation**: Traditional cover letter format with proper salutation and closing
- **Email Response Generation**: Professional email response format for replying to recruiters
- **Outreach Generation**: Cold outreach format for getting your foot in the door
- **Tone Selection**: Choose from professional, casual, or witty tones
- **Auto-Save Resume**: Resume text is automatically saved and loaded on return visits
- **Daily Usage Limits**: 10 free generations per day with automatic daily reset
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Toast Notifications**: Wizard-themed success and error notifications with sound effects

### Technical

- **Next.js 15+**: Latest Next.js with App Router
- **TypeScript**: Full type safety and IntelliSense support
- **TailwindCSS**: Utility-first CSS framework
- **PrimeReact**: Professional UI component library
- **OpenAI API**: GPT-3.5 integration for content generation
- **Local Storage**: Client-side data persistence
- **Responsive Design**: Mobile-first approach
- **SEO Optimized**: Proper metadata and structure

### Deployment

- **Netlify Ready**: Includes netlify.toml configuration
- **Environment Variables**: Secure API key management
- **Build Optimization**: Optimized for production deployment
- **Static Generation**: Fast loading and SEO-friendly

### Documentation

- **Comprehensive README**: Setup instructions, features, and deployment guide
- **API Documentation**: Clear API endpoint documentation
- **Type Definitions**: Complete TypeScript interfaces
- **Code Comments**: Well-documented codebase

---

## [Unreleased]

### Planned Features

- User authentication and account management
- Template library for different industries
- Advanced customization options
- Analytics and usage insights
- Integration with job boards
- Multi-language support
