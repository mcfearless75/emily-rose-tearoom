import { NextResponse } from "next/server";

const TO = "emilyrosetearoom@gmail.com";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const res = await fetch(`https://formsubmit.co/ajax/${TO}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        phone: phone || "-",
        subject: subject || "General enquiry",
        message,
        _subject: `Website enquiry: ${subject || "General"} from ${name}`,
        _replyto: email,
        _template: "table",
        _captcha: "false",
      }),
    });

    const result = await res.json().catch(() => ({}));
    const note = String(result.message || "");
    const delivered = res.ok && result.success === "true" && /submitted successfully/i.test(note);

    if (!delivered) {
      console.error("Form email not delivered", note);
      return NextResponse.json(
        { delivered: false, to: TO, needsActivation: /activation/i.test(note) },
        { status: 502 },
      );
    }

    return NextResponse.json({ delivered: true, to: TO });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
