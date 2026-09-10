"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type InputMode = "text" | "pdf" | "youtube";

type Summary = {
  id: string;
  title: string;
  source_type: InputMode;
  summary: string;
  key_points: string[];
  created_at: string;
};

export default function Home() {
  const router = useRouter();
  const [inputMode, setInputMode] = useState<InputMode>("text");
  const [content, setContent] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    async function loadUserAndLibrary() {
      const { data: { user } } = await supabase.auth.getUser();
      setUserEmail(user?.email ?? null);

      if (user) {
        const response = await fetch("/api/summaries");
        if (response.ok) setSummaries(await response.json());
      }
    }

    loadUserAndLibrary();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => loadUserAndLibrary());
    return () => subscription.unsubscribe();
  }, []);

  async function handleSummarize(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSummary(null);

    if (!userEmail) {
      router.push("/auth");
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append("sourceType", inputMode);
    formData.append("content", content);
    formData.append("sourceUrl", sourceUrl);
    if (pdfFile) formData.append("file", pdfFile);

    const response = await fetch("/api/summaries", { method: "POST", body: formData });
    const data = await response.json();
    setIsLoading(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to create a summary.");
      return;
    }

    setSummary(data);
    setSummaries((current) => [data, ...current]);
  }

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUserEmail(null);
    setSummaries([]);
  }

  function handlePdfChange(event: ChangeEvent<HTMLInputElement>) {
    setPdfFile(event.target.files?.[0] ?? null);
  }

  // The selected mode determines which kind of content the user can provide.
  const inputOptions: Record<InputMode, { icon: string; title: string; description: string; label: string; placeholder: string }> = {
    text: {
      icon: "Aa",
      title: "Paste text",
      description: "Articles, notes, or any text",
      label: "Your content",
      placeholder: "Paste your text here...",
    },
    pdf: {
      icon: "▧",
      title: "Upload PDF",
      description: "Reports and documents",
      label: "Choose a PDF file",
      placeholder: "PDF upload will be connected in the next step.",
    },
    youtube: {
      icon: "▶",
      title: "YouTube link",
      description: "Videos and lectures",
      label: "YouTube URL",
      placeholder: "https://www.youtube.com/watch?v=...",
    },
  };
  const inputDetails = inputOptions[inputMode];

  return (
    <div className="min-h-screen bg-[#f5f7f2] text-[#17221d]">
      <header className="border-b border-[#dce4da] bg-[#f9fbf7]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <a href="#top" className="flex items-center gap-3" aria-label="Clarity home">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#173d31] text-lg text-[#e9f5cf]">✦</span>
            <span className="text-lg font-bold tracking-tight">clarity</span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-medium text-[#68756c] md:flex" aria-label="Main navigation">
            <a href="#summarize" className="text-[#173d31]">Summarize</a>
            <a href="#library" className="transition-colors hover:text-[#173d31]">My library</a>
          </nav>
          {userEmail ? (
            <button onClick={handleSignOut} className="flex items-center gap-2 rounded-full border border-[#d5ded2] bg-white px-3 py-2 text-sm font-semibold shadow-sm">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#dcecc2] text-xs">{userEmail.slice(0, 2).toUpperCase()}</span>
              Sign out
            </button>
          ) : (
            <Link href="/auth" className="rounded-full border border-[#d5ded2] bg-white px-4 py-2 text-sm font-semibold shadow-sm">Sign in</Link>
          )}
        </div>
      </header>

      <main id="top" className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
        <section id="summarize" className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div>
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-[#6a8b4b]">Your thinking, clarified</p>
            <h1 className="max-w-xl text-5xl font-bold leading-[1.05] tracking-[-0.04em] text-[#173d31] sm:text-6xl">
              Make sense of more, in less time.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-[#68756c]">
              Turn articles, documents, and videos into clear summaries and useful takeaways.
            </p>
            <div className="mt-10 flex flex-wrap gap-3 text-sm text-[#68756c]">
              <span className="rounded-full bg-[#e3efd1] px-4 py-2">✦ AI-powered</span>
              <span className="rounded-full bg-[#e8eee6] px-4 py-2">⌁ Your library</span>
              <span className="rounded-full bg-[#f0e8d7] px-4 py-2">◷ Save time</span>
            </div>
          </div>

          <form onSubmit={handleSummarize} className="rounded-[2rem] border border-[#dce4da] bg-white p-3 shadow-[0_20px_60px_rgba(32,61,43,0.08)]" aria-labelledby="summarizer-title">
            <div className="rounded-[1.5rem] bg-[#f7faf5] p-6 sm:p-8">
              <div className="mb-7 flex items-center justify-between">
                <div>
                  <h2 id="summarizer-title" className="text-xl font-bold text-[#173d31]">What would you like to summarize?</h2>
                  <p className="mt-1 text-sm text-[#829087]">Choose a source to get started.</p>
                </div>
                <span className="rounded-full bg-[#e3efd1] px-3 py-1 text-xs font-bold text-[#55723e]">1 of 3</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {(Object.keys(inputOptions) as InputMode[]).map((mode) => {
                  const details = inputOptions[mode];
                  const isSelected = inputMode === mode;

                  return (
                    <button
                      key={mode}
                      type="button"
                      className={`rounded-2xl border-2 bg-white p-4 text-left shadow-sm transition hover:border-[#6a8b4b] ${isSelected ? "border-[#6a8b4b]" : "border-transparent"}`}
                      onClick={() => setInputMode(mode)}
                      aria-pressed={isSelected}
                    >
                      <span className="text-xl">{details.icon}</span>
                      <span className="mt-3 block text-sm font-bold text-[#173d31]">{details.title}</span>
                      <span className="mt-1 block text-xs leading-5 text-[#829087]">{details.description}</span>
                    </button>
                  );
                })}
              </div>

              <label className="mt-6 block text-sm font-bold text-[#173d31]" htmlFor="content">{inputDetails.label}</label>
              {inputMode === "pdf" ? (
                <input id="content" type="file" accept="application/pdf" onChange={handlePdfChange} className="mt-2 block min-h-36 w-full rounded-2xl border border-dashed border-[#cbd8c8] bg-white p-4 text-sm text-[#68756c] file:mr-4 file:rounded-lg file:border-0 file:bg-[#e3efd1] file:px-4 file:py-2 file:font-bold file:text-[#55723e]" />
              ) : inputMode === "youtube" ? (
                <input id="content" type="url" required value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} className="mt-2 w-full rounded-2xl border border-[#dce4da] bg-white p-4 text-sm outline-none placeholder:text-[#a3aea5] focus:border-[#6a8b4b]" placeholder={inputDetails.placeholder} />
              ) : (
                <textarea id="content" required value={content} onChange={(event) => setContent(event.target.value)} className="mt-2 min-h-36 w-full resize-y rounded-2xl border border-[#dce4da] bg-white p-4 text-sm outline-none placeholder:text-[#a3aea5] focus:border-[#6a8b4b]" placeholder={inputDetails.placeholder} />
              )}
              {error && <p className="mt-4 rounded-xl bg-[#f9e7e0] p-3 text-sm leading-6 text-[#9a4d3b]">{error}</p>}
              <button disabled={isLoading} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#173d31] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#285b48] disabled:cursor-wait disabled:opacity-60">
                <span>✦</span> {isLoading ? "Summarizing..." : "Summarize content"}
              </button>
              {summary && <article className="mt-5 rounded-2xl border border-[#cbd8c8] bg-white p-5"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#6a8b4b]">Your summary</p><h3 className="mt-2 text-xl font-bold text-[#173d31]">{summary.title}</h3><p className="mt-3 text-sm leading-7 text-[#68756c]">{summary.summary}</p><ul className="mt-4 space-y-2 text-sm leading-6 text-[#173d31]">{summary.key_points.map((point) => <li key={point}>✦ {point}</li>)}</ul></article>}
            </div>
          </form>
        </section>

        <section id="library" className="mt-20 border-t border-[#dce4da] pt-8">
          <div className="flex items-end justify-between">
            <div><p className="text-sm font-bold uppercase tracking-[0.2em] text-[#6a8b4b]">Your library</p><h2 className="mt-2 text-2xl font-bold text-[#173d31]">Recent summaries</h2></div>
            <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search library" className="w-40 rounded-full border border-[#dce4da] bg-white px-4 py-2 text-sm outline-none focus:border-[#6a8b4b]" aria-label="Search summaries" />
          </div>
          {summaries.filter((item) => item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.summary.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-[#cbd8c8] px-6 py-10 text-center text-sm text-[#829087]">{userEmail ? "Your saved summaries will appear here." : "Sign in to see your saved summaries."}</p>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-2">{summaries.filter((item) => item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.summary.toLowerCase().includes(searchQuery.toLowerCase())).map((item) => <article key={item.id} className="rounded-2xl border border-[#dce4da] bg-white p-5"><div className="flex items-center justify-between gap-4"><h3 className="font-bold text-[#173d31]">{item.title}</h3><span className="text-xs uppercase text-[#829087]">{item.source_type}</span></div><p className="mt-3 line-clamp-3 text-sm leading-6 text-[#68756c]">{item.summary}</p></article>)}</div>
          )}
        </section>
      </main>
    </div>
  );
}
