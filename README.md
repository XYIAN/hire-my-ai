# HireMyAI v1.0.0

An AI-powered content generator that helps job seekers create tailored cover letters, recruiter responses, and follow-up messages using OpenAI's GPT API.

## Features

- 🤖 **AI-Powered Generation**: Uses OpenAI's API to generate personalized content
- 📝 **Resume Storage**: Automatically saves and loads your resume for convenience
- 🎨 **Multiple Content Types**: Generate cover letters, email responses, or outreach messages
- 🎯 **Multiple Tones**: Choose from professional, casual, or witty tones
- 📊 **Usage Tracking**: 10 free generations per day with automatic daily reset
- 📱 **Mobile-First Design**: Fully responsive design that works on all devices
- 🎨 **Beautiful UI**: Built with PrimeReact and TailwindCSS using the Lara Dark Amber theme
- 📄 **PDF Export**: Export generated content as PDF
- 📋 **Copy to Clipboard**: Easy copying of generated content
- 🧙‍♂️ **Wizard-Themed Experience**: Magical notifications and loading animations
- ⚡ **Loading Overlay**: Wizard-themed loading spinner during content generation

## Tech Stack

- **Framework**: Next.js 16 with App Router (React 19)
- **Language**: TypeScript 6
- **Styling**: TailwindCSS 4 + PrimeReact 10
- **UI Components**: PrimeReact (Lara Dark Amber theme)
- **AI**: OpenAI API, called from a Netlify Function (`openai` SDK 7)
- **Rate limiting**: Netlify Blobs
- **PDF Export**: html2pdf.js
- **Hosting**: Netlify (`@netlify/plugin-nextjs`)

## Status of the generate endpoint

> **The generate function is not wired into the Netlify deploy.** On the live site and on deploy previews, `POST /api/generate` returns 404, so the Generate button fails. The site's "functions directory" setting in the Netlify UI points at `.next/serverless`, which does not exist, and `netlify.toml` does not override it, so `netlify/functions` is never scanned. This stays true until PR #12 (`feat: wire the generate function into the Netlify deploy`) merges. That PR is a separate decision because it turns on a public endpoint that spends the OpenAI key.

## Getting Started

### Prerequisites

- Node.js 26 (pinned in `.nvmrc`; `engines` allows 24 or newer). With nvm: `nvm use`
- npm 11
- [Netlify CLI](https://docs.netlify.com/cli/get-started/) to run the function locally
- An OpenAI API key, only if you want to generate content locally

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/XYIAN/hire-my-ai.git
   cd hire-my-ai
   ```

2. **Install dependencies**

   ```bash
   npm ci
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Fill in `OPENAI_API_KEY`. `.env` is ignored by git. Get a key from https://platform.openai.com/api-keys

4. **Run it**

   ```bash
   npm run dev        # pages only, http://localhost:3000 (no /api/generate)
   netlify dev        # pages and the function, http://localhost:8888
   ```

   The API is a Netlify Function, not a Next.js route, so `npm run dev` alone has no `/api/generate`. `netlify dev` runs Next.js and the functions in `netlify/functions` together and sets `NETLIFY_DEV=true`, which is what lets the function accept requests from `http://localhost`. `netlify dev` serves the function at `/.netlify/functions/generate`; the `/api/generate` path the page calls is added by PR #12.

## Usage

1. **Homepage**: Click "Get Started" to begin
2. **Resume Input**: Paste your resume (saved in your browser's local storage for next time)
3. **Job Posting**: Paste the job description and select your preferred tone
4. **Generate**: Use the SplitButton to choose your content type:
   - **Cover Letter**: Traditional job application format
   - **Email Response**: Reply to a recruiter's email
   - **Outreach**: Cold email to introduce yourself
5. **Review & Export**: Review the generated content and export as PDF or copy to clipboard

## Project Structure

```
netlify/
├── functions/
│   └── generate.mjs       # The API: POST -> OpenAI (Netlify Functions v2)
└── lib/
    └── guard.mjs          # Origin check, body cap, daily rate limiter
src/
├── app/                   # Next.js App Router pages (all static)
│   ├── builder/           # Resume & job input page
│   ├── result/            # Generated content display page
│   └── layout.tsx         # Root layout with providers
├── components/            # Reusable UI components
├── hooks/                 # Custom React hooks
├── lib/providers/         # React providers
├── types/                 # TypeScript type definitions
└── utils/                 # Browser storage helpers
tests/                     # node:test tests for the function and its guards
```

There is no `src/app/api` directory. The only server code is the Netlify Function.

## API

`POST /api/generate` (served by `netlify/functions/generate.mjs`)

Request body (JSON):

| Field        | Type   | Notes                                                           |
| ------------ | ------ | --------------------------------------------------------------- |
| `resume`     | string | Required, at most 12,000 characters                             |
| `jobPosting` | string | Required, at most 8,000 characters                              |
| `tone`       | string | `professional` (default), `casual` or `witty`                   |
| `type`       | string | `cover-letter` (default), `email-response` or `outreach`        |

Response: `200 { "content": "..." }`, or `{ "error": "..." }` with one of:

| Status | Meaning                                                          |
| ------ | ---------------------------------------------------------------- |
| 400    | Body is not a JSON object, a field is missing, or a value is unknown |
| 403    | The `Origin` header is missing or not allowed                    |
| 405    | Not `POST` or `OPTIONS`                                          |
| 413    | Body over 64 KB, or a field over its length limit                |
| 415    | Not `application/json`                                           |
| 429    | Daily limit reached (`Retry-After` is set), or OpenAI is rate limiting |
| 500    | `OPENAI_API_KEY` is not set                                      |
| 502    | The OpenAI call failed                                           |
| 503    | The rate-limit store is unavailable; OpenAI is not called        |

## Security design

The function spends the site's OpenAI key, so every request is checked before OpenAI is called, in this order: method, origin, content type, body size, input shape and length, then the rate limit.

- **Origin allow-list, no wildcard CORS.** Accepted: `https://hire-my-ai.netlify.app`, this site's deploy previews (`https://deploy-preview-<n>--hire-my-ai.netlify.app`), anything listed in `ALLOWED_ORIGINS`, and `http://localhost` / `http://127.0.0.1` only under `netlify dev`. This stops other websites from using the endpoint through a visitor's browser. It does not stop a script, which can send any `Origin` header.
- **Server-side daily rate limit** is what bounds spend: 10 requests per visitor (an IPv6 /64 counts as one visitor) and 200 for the whole site per UTC day, counted in Netlify Blobs before the OpenAI call. Client IPs are stored only as a keyed hash, and old counters are deleted daily. If the store fails, the function answers 503 and does not call OpenAI.
- **Input and output caps:** 64 KB body, 12,000-character resume, 8,000-character job posting, 1,000 output tokens, 25-second timeout, no retries.
- **The caller controls nothing but the text.** The model, system prompt and token budget are fixed on the server; `tone` and `type` accept known values only; extra fields are ignored.
- **The key stays on the server.** It is read from the function's environment and is not exposed to the client bundle. Upstream error details are logged on the server and never returned to the caller.
- The "10 generations per day" counter shown in the UI is kept in the browser and is a convenience only. The server-side limit is the real one.

## Environment Variables

Set these in the Netlify UI for deploys, or in `.env` for `netlify dev`. See `.env.example`.

| Variable                        | Description                                                                 | Required | Default       |
| ------------------------------- | --------------------------------------------------------------------------- | -------- | ------------- |
| `OPENAI_API_KEY`                | OpenAI API key. Server only.                                                | Yes      | none          |
| `OPENAI_MODEL`                  | Model id for chat completions                                               | No       | `gpt-6-luna`  |
| `GENERATE_LIMIT_PER_IP_PER_DAY` | Requests per visitor per UTC day (positive integer)                         | No       | `10`          |
| `GENERATE_LIMIT_GLOBAL_PER_DAY` | Requests for the whole site per UTC day (positive integer)                  | No       | `200`         |
| `ALLOWED_ORIGINS`               | Extra allowed origins, comma separated, exact match (e.g. a custom domain)  | No       | none          |

## Deployment

The site deploys to Netlify from `main`. `netlify.toml` sets the build command (`npm run build`), the publish directory (`.next`), Node 26 and the `@netlify/plugin-nextjs` plugin. Set `OPENAI_API_KEY` in the Netlify UI.

The API only exists on Netlify: it is a Netlify Function and uses Netlify Blobs for its rate limit. Deploying the pages elsewhere gives a site whose Generate button has nothing to call. See "Status of the generate endpoint" above for the current state on Netlify itself.

## Development

### Available Scripts

- `npm run dev` - Start the Next.js development server (pages only)
- `npm run build` - Build for production
- `npm run start` - Start the production server (pages only)
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run the TypeScript compiler without emitting
- `npm test` - Run the function and guard tests (`node --test`); no network, no real key

CI runs lint, typecheck, test and build on every pull request.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for a complete list of changes and features.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

Built with ❤️ using Next.js, TypeScript, and OpenAI
