"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

function AuthForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(() => searchParams.get("error") ?? "");
  const [isError, setIsError] = useState(() => Boolean(searchParams.get("error")));
  const [cooldown, setCooldown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cooldown > 0) return;

    setIsLoading(true);
    setMessage("");
    setIsError(false);

    const supabase = createSupabaseBrowserClient();
    const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    const siteUrl = configuredSiteUrl && configuredSiteUrl !== "http://localhost:3000"
      ? configuredSiteUrl
      : window.location.origin;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${siteUrl}/auth/callback` },
    });

    setIsLoading(false);

    if (error) {
      setIsError(true);
      const errorText = error.message.toLowerCase();
      if (errorText.includes("rate limit") || errorText.includes("too many")) {
        setMessage("Email delivery is temporarily busy. Please wait a few minutes, then try again.");
      } else if (errorText.includes("smtp") || errorText.includes("confirmation")) {
        setMessage("We couldn't send your sign-in link right now. Please try again in a moment.");
      } else {
        setMessage("We couldn't complete sign-in right now. Please check your email and try again.");
      }
      return;
    }

    setMessage("Check your inbox and spam folder for the sign-in link.");
    setCooldown(60);
    const timer = window.setInterval(() => {
      setCooldown((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
  }

  return (
    <main className="min-h-screen bg-[#f5f7f2] px-5 py-5 sm:px-8 lg:grid lg:place-items-center lg:py-8">
      <section className="mx-auto grid min-h-[min(760px,calc(100vh-4rem))] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-[#dce4da] bg-white shadow-[0_24px_80px_rgba(32,61,43,0.1)] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#173d31] p-8 text-white sm:p-12 lg:p-14">
          <div className="relative z-10">
            <Link href="/" className="flex items-center gap-3 text-lg font-bold tracking-tight">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e9f5cf] text-lg text-[#173d31]">✦</span>
              clarity
            </Link>
            <div className="mt-20 max-w-md sm:mt-28">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#b9d77f]">A clearer way to think</p>
              <h1 className="mt-5 text-4xl font-bold leading-tight tracking-[-0.03em] sm:text-5xl">Make space for what matters.</h1>
              <p className="mt-6 max-w-sm text-base leading-7 text-[#c5d4c9]">Your articles, documents, and videos are waiting to become clear, useful takeaways.</p>
            </div>
          </div>
          <div className="relative z-10 mt-16 flex items-center gap-3 text-sm text-[#c5d4c9]">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#315b49] text-[#e9f5cf]">✓</span>
            <span>Private by design. Yours to explore.</span>
          </div>
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full border-[32px] border-[#285642]" aria-hidden="true" />
          <div className="absolute -right-10 top-20 h-24 w-24 rounded-full bg-[#6a8b4b]/40" aria-hidden="true" />
        </div>

        <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
          <div className="max-w-md">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#6a8b4b]">Your workspace</p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#173d31]">Welcome back.</h2>
            <p className="mt-3 leading-7 text-[#68756c]">Sign in with your email and we&apos;ll send you a secure link.</p>
            <form className="mt-9" onSubmit={handleSubmit}>
              <label className="text-sm font-bold text-[#173d31]" htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-xl border border-[#dce4da] bg-[#fbfcfa] p-3.5 outline-none transition focus:border-[#6a8b4b] focus:ring-4 focus:ring-[#e3efd1]"
                placeholder="you@example.com"
              />
              <button disabled={isLoading || cooldown > 0} className="mt-4 w-full rounded-xl bg-[#173d31] px-5 py-3.5 font-bold text-white transition hover:bg-[#285b48] disabled:cursor-wait disabled:opacity-60">
                {isLoading ? "Sending link..." : cooldown > 0 ? `Try again in ${cooldown}s` : "Continue with email"}
              </button>
            </form>
            {message && <p role="status" className={`mt-5 rounded-xl p-3 text-sm leading-6 ${isError ? "bg-[#f9e7e0] text-[#9a4d3b]" : "bg-[#e3efd1] text-[#55723e]"}`}>{message}</p>}
            <p className="mt-8 text-center text-xs leading-5 text-[#829087]">By continuing, you agree to keep your workspace secure.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthForm />
    </Suspense>
  );
}
