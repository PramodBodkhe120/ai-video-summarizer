# Clarity — AI Video & Content Summarizer

A full-stack Next.js application that turns YouTube videos, PDF documents, and long-form text into concise summaries and key takeaways using Google Gemini, with passwordless authentication and personal summary history powered by Supabase.

---

## Current Features

- **Multi-Source Summarization**
  - **YouTube Videos**: Extracts captions from YouTube video URLs using `youtube-transcript`.
  - **PDF Documents**: Extracts text from uploaded PDF files using `pdf-parse`.
  - **Plain Text**: Summarizes pasted articles, notes, or transcripts.
- **AI-Powered Output**: Generates a structured title, concise summary, and bulleted key points via Google Gemini (`@google/generative-ai`).
- **Passwordless Authentication**: Email magic-link sign-in via Supabase Auth (`/auth` and `/auth/callback`) with resend cooldown and error feedback.
- **Personal Summary Library**: Authenticated users can save summaries to PostgreSQL and search their saved history by title or summary text.
- **Row-Level Security (RLS)**: Database policies ensure users can only view, insert, and delete their own summaries.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **Authentication & Database**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **AI Integration**: Google Gemini (`@google/generative-ai`)
- **Content Extraction**: `youtube-transcript`, `pdf-parse`
- **Deployment**: Vercel

---

## Project Structure

```text
.
├── LICENSE
└── ai-summarizer/
    ├── app/
    │   ├── api/
    │   │   └── summaries/
    │   │       └── route.ts        # POST (extract, summarize, save) & GET (user library)
    │   ├── auth/
    │   │   ├── callback/route.ts   # Supabase OTP/PKCE code exchange
    │   │   └── page.tsx            # Passwordless email sign-in UI
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx                # Main dashboard & summary library UI
    ├── lib/
    │   └── supabase/
    │       ├── browser.ts          # Client-side Supabase helper
    │       └── server.ts           # Server-side cookie-aware Supabase helper
    ├── public/
    ├── supabase-schema.sql         # Table definition, indexes, and RLS policies
    ├── next.config.ts
    ├── package.json
    └── vercel.json
```

---

## Local Setup

### 1. Clone the repository & install dependencies

```bash
git clone https://github.com/pramodbodkhe120/ai-video-summarizer.git
cd ai-video-summarizer/ai-summarizer
npm install
```

### 2. Configure Supabase

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Enable **Email** authentication under **Authentication → Providers**.
3. Under **Authentication → URL Configuration**, add your local callback URL to **Redirect URLs**:
   ```text
   http://localhost:3000/auth/callback
   ```
4. Open the **SQL Editor** and run the contents of [`ai-summarizer/supabase-schema.sql`](ai-summarizer/supabase-schema.sql) to create the `public.summaries` table, index, and Row Level Security policies.

### 3. Configure environment variables

Create `ai-summarizer/.env.local` with the following variables (never commit `.env.local`):

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
GOOGLE_GEMINI_API_KEY=your_google_gemini_api_key
```

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` come from **Supabase → Project Settings → API**.
- `GOOGLE_GEMINI_API_KEY` comes from [Google AI Studio](https://aistudio.google.com/) and is used strictly on the server inside `app/api/summaries/route.ts`.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

Run inside `ai-summarizer/`:

```bash
npm run dev     # Start Next.js development server
npm run build   # Build for production
npm run start   # Start production server
npm run lint    # Run ESLint
npx tsc --noEmit # Type-check TypeScript
```

---

## Deploying to Vercel

Because the Next.js application lives inside the `ai-summarizer/` subdirectory:

1. Set the **Root Directory** to `ai-summarizer` in your Vercel project settings.
2. Add all environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `GOOGLE_GEMINI_API_KEY`) in Vercel Project Settings.
3. Update `NEXT_PUBLIC_SITE_URL` to your deployed `https://...` domain and add `https://your-domain.vercel.app/auth/callback` to Supabase **Redirect URLs**.

---

## Planned Improvements

- Update the Gemini model configuration in `app/api/summaries/route.ts` to a currently supported Flash model and add multi-section outputs (detailed summary, topics, timestamps, takeaways, FAQs).
- Add video/audio file upload support with speech-to-text transcription and long-video handling.
- Add full summary detail view, copy/export (Markdown/TXT/JSON), and delete actions in the library.

---

## License

Licensed under the [Apache License 2.0](LICENSE).
