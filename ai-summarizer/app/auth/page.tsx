"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get("error");
    if (error) {
      setMessage(error);
      setIsError(true);
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cooldown > 0) return;

    setIsLoading(true);
    setMessage("");
    setIsError(false);

    const supabase = createSupabaseBrowserClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${siteUrl}/auth/callback` },
    });

    setIsLoading(false);

    if (error) {
      setIsError(true);
      const errorText = error.message.toLowerCase();
      if (errorText.includes("rate limit") || errorText.includes("too many")) {
        setMessage("Supabase has temporarily limited email requests. Wait a few minutes, then try once. Configure custom SMTP in Supabase for higher limits.");
      } else if (errorText.includes("smtp") || errorText.includes("confirmation")) {
        setMessage("Supabase could not send the email. Check Authentication > SMTP Settings, or configure a custom SMTP provider.");
      } else {
        setMessage(error.message);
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
    <main className="grid min-h-screen place-items-center bg-[#f5f7f2] px-6 py-12">
      <section className="w-full max-w-md rounded-[2rem] border border-[#dce4da] bg-white p-8 shadow-[0_20px_60px_rgba(32,61,43,0.08)]">
        <Link href="/" className="flex items-center gap-3 text-lg font-bold tracking-tight text-[#173d31]">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#173d31] text-lg text-[#e9f5cf]">✦</span>
          clarity
        </Link>
        <h1 className="mt-12 text-3xl font-bold tracking-tight text-[#173d31]">Welcome back.</h1>
        <p className="mt-3 leading-7 text-[#68756c]">Enter your email and we&apos;ll send you a secure sign-in link.</p>
        <form className="mt-8" onSubmit={handleSubmit}>
          <label className="text-sm font-bold text-[#173d31]" htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#dce4da] p-3.5 outline-none focus:border-[#6a8b4b]"
            placeholder="you@example.com"
          />
          <button disabled={isLoading || cooldown > 0} className="mt-4 w-full rounded-xl bg-[#173d31] px-5 py-3.5 font-bold text-white disabled:cursor-wait disabled:opacity-60">
            {isLoading ? "Sending link..." : cooldown > 0 ? `Try again in ${cooldown}s` : "Send sign-in link"}
          </button>
        </form>
        {message && <p className={`mt-5 rounded-xl p-3 text-sm leading-6 ${isError ? "bg-[#f9e7e0] text-[#9a4d3b]" : "bg-[#e3efd1] text-[#55723e]"}`}>{message}</p>}
      </section>
    </main>
  );
}
