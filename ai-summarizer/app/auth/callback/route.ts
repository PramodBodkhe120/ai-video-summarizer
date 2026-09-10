import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      const errorUrl = new URL("/auth", request.url);
      errorUrl.searchParams.set("error", "This sign-in link is invalid or expired. Request a new link.");
      return NextResponse.redirect(errorUrl);
    }
  } else {
    const errorUrl = new URL("/auth", request.url);
    errorUrl.searchParams.set("error", "The confirmation link is missing its code. Request a new link.");
    return NextResponse.redirect(errorUrl);
  }

  return NextResponse.redirect(new URL("/", request.url));
}
