import { GoogleGenerativeAI } from "@google/generative-ai";
import { PDFParse } from "pdf-parse";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type SourceType = "text" | "pdf" | "youtube";

function cleanJsonResponse(text: string) {
  return text.replace(/^```json\s*/, "").replace(/\s*```$/, "").trim();
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in before creating a summary." }, { status: 401 });
  }

  if (!process.env.GOOGLE_GEMINI_API_KEY) {
    return NextResponse.json({ error: "GOOGLE_GEMINI_API_KEY is not configured yet." }, { status: 503 });
  }

  const formData = await request.formData();
  const sourceType = formData.get("sourceType") as SourceType;
  const sourceUrl = String(formData.get("sourceUrl") ?? "");
  let content = String(formData.get("content") ?? "");

  if (sourceType === "pdf") {
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose a PDF file before summarizing." }, { status: 400 });
    }

    try {
      const parser = new PDFParse({ data: new Uint8Array(await file.arrayBuffer()) });
      const parsedPdf = await parser.getText();
      await parser.destroy();
      content = parsedPdf.text;
    } catch {
      return NextResponse.json({ error: "Could not read this PDF. The file may be corrupted or password-protected." }, { status: 422 });
    }
  }

  if (sourceType === "youtube") {
    if (!sourceUrl) {
      return NextResponse.json({ error: "Add a YouTube URL before summarizing." }, { status: 400 });
    }

    try {
      const { fetchTranscript } = await import("youtube-transcript");
      const transcript = await fetchTranscript(sourceUrl);
      content = transcript.map((entry) => entry.text).join(" ");
    } catch {
      return NextResponse.json({ error: "Could not fetch the transcript. The video may not have captions or the URL may be invalid." }, { status: 422 });
    }
  }

  if (!content.trim()) {
    return NextResponse.json({ error: "Add some content before summarizing." }, { status: 400 });
  }

  let responseText: string;
  try {
    const googleAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);
    const model = googleAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      generationConfig: { responseMimeType: "application/json" },
    });
    const response = await model.generateContent([
      "You summarize content for busy readers. Return JSON with this exact shape: {\"title\": string, \"summary\": string, \"keyPoints\": string[]}. Keep the summary to 2-4 sentences and provide 3-6 concise key points.",
      content.slice(0, 50000),
    ]);
    responseText = response.response.text();
  } catch {
    return NextResponse.json({ error: "The AI service is temporarily unavailable. Please try again in a moment." }, { status: 502 });
  }

  if (!responseText) {
    return NextResponse.json({ error: "The AI returned an empty response." }, { status: 502 });
  }

  let result: { title: string; summary: string; keyPoints: string[] };
  try {
    result = JSON.parse(cleanJsonResponse(responseText));
  } catch {
    return NextResponse.json({ error: "The AI response could not be read. Please try again." }, { status: 502 });
  }

  const { data: savedSummary, error } = await supabase
    .from("summaries")
    .insert({
      user_id: user.id,
      title: result.title,
      source_type: sourceType,
      source_url: sourceUrl || null,
      source_preview: content.slice(0, 240),
      summary: result.summary,
      key_points: result.keyPoints,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(savedSummary);
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in to view your library." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("summaries")
    .select("id, title, source_type, source_preview, summary, key_points, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
