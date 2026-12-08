import { NextRequest, NextResponse } from "next/server";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const providerError = { error: "Could not subscribe. Please try again." };

/** Start a Buttondown subscription with its default email confirmation. */
export async function POST(req: NextRequest) {
  const body: { email?: unknown } | null = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";

  if (email.length > 254 || !emailPattern.test(email)) {
    return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
  }

  const apiKey = process.env.BUTTONDOWN_API_KEY;
  if (!apiKey) {
    console.error("BUTTONDOWN_API_KEY is not set");
    return NextResponse.json(
      { error: "Newsletter is not configured yet. Please try again later." },
      { status: 503 },
    );
  }

  try {
    const response = await fetch("https://api.buttondown.com/v1/subscribers", {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email_address: email }),
      signal: AbortSignal.timeout(8000),
    });

    if (response.ok) {
      return NextResponse.json({ message: "Check your inbox for a confirmation email." });
    }

    // Buttondown errors can contain the subscriber's email address.
    console.error("Buttondown subscription failed", response.status);
    return NextResponse.json(providerError, { status: response.status === 429 ? 429 : 502 });
  } catch {
    console.error("Buttondown subscription request failed");
    return NextResponse.json(providerError, { status: 502 });
  }
}
