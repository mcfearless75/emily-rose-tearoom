"use client";

import { useState } from "react";

const INBOX = "emilyrosetearoom@gmail.com";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

function trackLead(subject: string) {
  const params = { form_name: "contact", enquiry_type: subject };
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "generate_lead", ...params });
  if (typeof window.gtag === "function") {
    window.gtag("event", "generate_lead", params);
  }
}

function mailtoLink(data: { name: string; email: string; phone: string; subject: string; message: string }) {
  const body = [
    data.message,
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone || "-"}`,
  ].join("\n");
  return `mailto:${INBOX}?subject=${encodeURIComponent(`Website enquiry: ${data.subject}`)}&body=${encodeURIComponent(body)}`;
}

export default function ContactForm() {
  const [status, setStatus] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("Sending...");
    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      subject: (form.elements.namedItem("subject") as HTMLSelectElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
    };

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json().catch(() => ({}));

    if (res.ok && result.delivered) {
      trackLead(data.subject);
      setStatus("Thank you. Your message has been emailed to the tearoom.");
      form.reset();
      return;
    }

    trackLead(data.subject);
    window.location.href = mailtoLink(data);
    setStatus(`We could not send that automatically. Your email app will open, addressed to ${INBOX}. Please press send.`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-1">Name *</label>
        <input id="name" name="name" required className="w-full border rounded px-3 py-2" />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-1">Email *</label>
        <input id="email" name="email" type="email" required className="w-full border rounded px-3 py-2" />
      </div>
      <div>
        <label htmlFor="phone" className="block text-sm font-medium mb-1">Phone</label>
        <input id="phone" name="phone" type="tel" className="w-full border rounded px-3 py-2" />
      </div>
      <div>
        <label htmlFor="subject" className="block text-sm font-medium mb-1">Subject</label>
        <select id="subject" name="subject" className="w-full border rounded px-3 py-2">
          <option>General enquiry</option>
          <option>Booking / Afternoon tea</option>
          <option>Birthday or celebration</option>
          <option>Baby shower</option>
          <option>Private hire</option>
          <option>Event catering</option>
        </select>
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium mb-1">Message *</label>
        <textarea id="message" name="message" rows={5} required className="w-full border rounded px-3 py-2" />
      </div>
      <button type="submit" className="bg-rose-700 text-white px-6 py-2 rounded hover:bg-rose-800">
        Send Message
      </button>
      {status && <p className="text-sm mt-2">{status}</p>}
    </form>
  );
}
