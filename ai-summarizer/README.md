# Clarity: AI Content Summarizer

Clarity accepts pasted text, PDF files, and YouTube links, then uses Google Gemini to create a short summary and key points. Signed-in users can search their personal summary library.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project and enable email authentication.

3. Run the contents of `supabase-schema.sql` in the Supabase SQL Editor. This creates the summaries table and row-level security policies, so users can only access their own saved summaries.

4. Copy `.env.example` to `.env.local`. Keep your Supabase URL and anon key there, set `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, then add your Google AI Studio/Gemini API key as `GOOGLE_GEMINI_API_KEY`. Supabase keys provide authentication and database access; they cannot generate AI summaries by themselves.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. In Supabase Authentication settings, add `http://localhost:3000/auth/callback` as a redirect URL.

Keep `npm run dev` running while opening a local email link. For a deployed app, change `NEXT_PUBLIC_SITE_URL` to the deployed HTTPS URL and add its `/auth/callback` URL in Supabase.

## Useful commands

```bash
npm run lint
npm run build
```

## How the main pieces fit together

- `app/page.tsx` is the interactive dashboard. It collects input, calls the API, and displays saved summaries.
- `app/auth/page.tsx` sends a passwordless sign-in email through Supabase.
- `app/api/summaries/route.ts` verifies the user, extracts PDF/YouTube text, calls Google Gemini, and saves the result.
- `lib/supabase/browser.ts` is used by client components; `lib/supabase/server.ts` is used by server routes.
- `supabase-schema.sql` defines the database table and security policies.
