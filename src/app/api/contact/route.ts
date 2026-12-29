import { NextResponse } from "next/server";

interface ContactPayload {
  name?: string;
  email?: string;
  topic?: string;
  message?: string;
  website?: string; // honeypot
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: ContactPayload;

  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Silent honeypot check for bots
  if (body.website && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, mode: "filtered" });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const topic = (body.topic ?? "General Inquiry").trim();
  const message = (body.message ?? "").trim();

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name (2–100 characters)." },
      { status: 400 }
    );
  }

  if (!EMAIL_RE.test(email) || email.length > 150) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (message.length < 10 || message.length > 3000) {
    return NextResponse.json(
      { ok: false, error: "Please write a message between 10 and 3000 characters." },
      { status: 400 }
    );
  }

  const targetEmail = "rahul.sharma62400@gmail.com";

  // Option A: Live delivery via Resend (set RESEND_API_KEY in .env.local / Vercel)
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
          to: [targetEmail],
          reply_to: email,
          subject: `[Portfolio · ${topic}] New message from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`,
        }),
      });

      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: "Email delivery service returned an error. Please try direct email.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        mode: "delivered",
        message: "Transmission delivered! Rahul will get back to you shortly.",
      });
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error: "Could not reach email service. Please try direct email instead.",
        },
        { status: 502 }
      );
    }
  }

  // Option B: Live delivery via Web3Forms (set WEB3FORMS_ACCESS_KEY in .env.local / Vercel)
  const web3Key = process.env.WEB3FORMS_ACCESS_KEY;
  if (web3Key) {
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: web3Key,
          name,
          email,
          subject: `[Portfolio · ${topic}] New message from ${name}`,
          message,
        }),
      });
      const rawText = await res.text();
      let data: { success?: boolean; message?: string } = {};
      try {
        data = JSON.parse(rawText) as { success?: boolean; message?: string };
      } catch {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Web3Forms blocked server-side submission (403). Use NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY for client-side submission on the free tier.",
          },
          { status: 502 }
        );
      }
      if (!res.ok || !data.success) {
        return NextResponse.json(
          { ok: false, error: data.message || "Could not send via Web3Forms. Try direct email." },
          { status: 502 }
        );
      }
      return NextResponse.json({
        ok: true,
        mode: "delivered",
        message: "Transmission delivered! Rahul will get back to you shortly.",
      });
    } catch {
      return NextResponse.json(
        { ok: false, error: "Network error contacting email service." },
        { status: 502 }
      );
    }
  }

  // Option C: Local/preview fallback — validated & accepted without dropping silently
  console.log("[Portfolio Contact Form]", { name, email, topic, message });
  return NextResponse.json({
    ok: true,
    mode: "preview",
    message:
      "Message validated and logged! Add RESEND_API_KEY or WEB3FORMS_ACCESS_KEY in your env to enable instant inbox delivery, or use the direct link right here:",
  });
}
