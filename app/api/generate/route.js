// frontend/app/api/generate/route.js
import { NextResponse } from "next/server";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export async function POST(req) {
  try {
    const { template, input } = await req.json();

    // call your Express backend
    const r = await fetch(`${BACKEND_URL}/v1/media/ai-text-generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ template, input }),
    });

    const data = await r.json();

    // if backend itself errors
    if (!r.ok) {
      return NextResponse.json(
        { error: data?.message || "Generation failed" },
        { status: 500 }
      );
    }

    // ✅ backend returns only the structured flyer object
    const structured = data;

    // build plain text for copy feature
    const text = [
      structured.headline,
      "Highlights:",
      ...(structured.bullets || []).map((b) => `• ${b}`),
      "",
      structured.location,
      structured.cta,
      structured.closing,
    ].join("\n");

    return NextResponse.json({
      structured,
      text,
      provider: "gemini-1.5-flash", // or whatever model you want to tag
    });
  } catch (e) {
    return NextResponse.json(
      { error: e.message || "Network error" },
      { status: 500 }
    );
  }
}


