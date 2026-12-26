"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

const TOPICS = [
  { value: "CUSTOM_BOUQUET", label: "Custom Bouquet Request" },
  { value: "BULK_EVENT", label: "Bulk / Wedding / Return Gifts" },
  { value: "ORDER_HELP", label: "Order Status or Address Help" },
  { value: "DAMAGED_ITEM", label: "Transit Damage Report" },
  { value: "GENERAL", label: "General Question" },
];

export function SupportFormClient({ initialTopic }: { initialTopic?: string }) {
  const validInitial = TOPICS.some((t) => t.value === initialTopic)
    ? (initialTopic as string)
    : "GENERAL";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(validInitial);
  const [orderNumber, setOrderNumber] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketNumber, setTicketNumber] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          topic,
          orderNumber,
          subject,
          message,
          website: "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your query details.");
        return;
      }
      setTicketNumber(data.ticket.ticketNumber);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (ticketNumber) {
    return (
      <div className="rounded-card border border-linen bg-white p-8 text-center shadow-soft">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-sage-dark">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-2xl font-medium text-espresso">Query received!</h2>
        <p className="mt-2 text-sm text-taupe">
          Reference number:{" "}
          <span className="font-mono font-semibold text-espresso">{ticketNumber}</span>
        </p>
        <p className="mt-2 text-sm text-taupe">
          Our team will review your request and reply via phone/WhatsApp or email shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setTicketNumber(null);
            setSubject("");
            setMessage("");
          }}
          className="btn-secondary mt-6"
        >
          Send another query
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-card border border-linen bg-white p-6 shadow-soft sm:p-8"
    >
      {error ? (
        <div role="alert" className="mb-5 rounded-btn border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="s-name" className="mb-1.5 block text-xs font-medium text-espresso">
            Your name *
          </label>
          <input
            id="s-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
          />
        </div>
        <div>
          <label htmlFor="s-phone" className="mb-1.5 block text-xs font-medium text-espresso">
            Mobile / WhatsApp *
          </label>
          <input
            id="s-phone"
            type="tel"
            inputMode="numeric"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input-field"
            placeholder="9876543210"
          />
        </div>
        <div>
          <label htmlFor="s-email" className="mb-1.5 block text-xs font-medium text-espresso">
            Email (optional)
          </label>
          <input
            id="s-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
          />
        </div>
        <div>
          <label htmlFor="s-topic" className="mb-1.5 block text-xs font-medium text-espresso">
            Topic *
          </label>
          <select
            id="s-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="input-field"
          >
            {TOPICS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="s-order" className="mb-1.5 block text-xs font-medium text-espresso">
            Order number (if asking about an order)
          </label>
          <input
            id="s-order"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="input-field font-mono uppercase"
            placeholder="SCH-2026-XXXXX"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="s-subject" className="mb-1.5 block text-xs font-medium text-espresso">
            Subject *
          </label>
          <input
            id="s-subject"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="input-field"
            placeholder="e.g., Custom pastel bouquet for birthday"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="s-message" className="mb-1.5 block text-xs font-medium text-espresso">
            Message *
          </label>
          <textarea
            id="s-message"
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="input-field py-2.5"
            placeholder="Share colors, stem count, delivery city, preferred date, or any question..."
          />
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary mt-6 w-full">
        <Send className="h-4 w-4" />
        {loading ? "Submitting..." : "Submit Query"}
      </button>
    </form>
  );
}
