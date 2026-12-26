"use client";

import React, { useState } from "react";
import { X, Send } from "lucide-react";
import { TICKET_STATUS_LABELS, TICKET_TOPIC_LABELS } from "@/lib/utils";

interface TicketMsg {
  id: string;
  senderType: string;
  body: string;
  isInternalNote: boolean;
  createdAt: string;
}

interface TicketRow {
  id: string;
  ticketNumber: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  orderNumber: string;
  subject: string;
  message: string;
  status: string;
  priority: string;
  createdAt: string;
  messages: TicketMsg[];
}

export function AdminQueriesClient({ initialTickets }: { initialTickets: TicketRow[] }) {
  const [tickets, setTickets] = useState(initialTickets);
  const [selected, setSelected] = useState<TicketRow | null>(null);
  const [status, setStatus] = useState("OPEN");
  const [priority, setPriority] = useState("NORMAL");
  const [replyBody, setReplyBody] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(true);
  const [saving, setSaving] = useState(false);

  function openTicket(t: TicketRow) {
    setSelected(t);
    setStatus(t.status);
    setPriority(t.priority);
    setReplyBody("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/tickets/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          replyBody,
          isInternalNote,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ticket) {
        const updated: TicketRow = {
          ...data.ticket,
          createdAt: data.ticket.createdAt,
        };
        setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        setSelected(updated);
        setReplyBody("");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-espresso sm:text-3xl">Helpdesk & Queries</h1>
        <p className="mt-1 text-sm text-taupe">
          Manage customer questions, custom bouquet requests, bulk orders, and internal notes.
        </p>
      </div>

      <div className="grid gap-4">
        {tickets.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => openTicket(t)}
            className="flex w-full flex-col gap-2 rounded-card border border-linen bg-white p-5 text-left transition hover:border-espresso/30 hover:shadow-soft sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-terracotta">
                  {t.ticketNumber}
                </span>
                <span className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-medium text-espresso">
                  {TICKET_TOPIC_LABELS[t.topic] ?? t.topic}
                </span>
                {t.orderNumber ? (
                  <span className="font-mono text-[11px] text-taupe">Order: {t.orderNumber}</span>
                ) : null}
              </div>
              <p className="mt-1.5 font-medium text-espresso">{t.subject}</p>
              <p className="text-xs text-taupe">
                {t.name} • {t.phone} {t.email ? `• ${t.email}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-medium text-sage-dark">
                {TICKET_STATUS_LABELS[t.status] ?? t.status}
              </span>
            </div>
          </button>
        ))}

        {tickets.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-taupe">
            No customer queries yet.
          </div>
        ) : null}
      </div>

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-espresso/45 p-4 py-10">
          <div className="w-full max-w-xl rounded-card bg-ivory p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-linen pb-4">
              <div>
                <p className="font-mono text-xs text-terracotta">{selected.ticketNumber}</p>
                <h2 className="font-serif text-xl font-medium text-espresso">{selected.subject}</h2>
                <p className="mt-1 text-xs text-taupe">
                  {selected.name} • {selected.phone} {selected.email ? `• ${selected.email}` : ""}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="rounded-btn p-1.5 text-taupe hover:bg-cream">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-btn border border-linen bg-white p-4 text-sm text-espresso">
              {selected.message}
            </div>

            {selected.messages.length > 0 ? (
              <div className="mt-4 space-y-2">
                {selected.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-btn p-3 text-xs ${
                      m.isInternalNote
                        ? "border border-warning/30 bg-warning/10 text-espresso"
                        : "border border-sage/30 bg-sage-soft text-espresso"
                    }`}
                  >
                    <p className="font-semibold">
                      {m.isInternalNote ? "Internal Note" : "Admin Reply"}
                    </p>
                    <p className="mt-1">{m.body}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <form onSubmit={handleSave} className="mt-5 space-y-3 border-t border-linen pt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-espresso">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
                    {Object.entries(TICKET_STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-espresso">Priority</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input-field">
                    <option value="LOW">Low</option>
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-espresso">Add Note / Reply</label>
                <textarea
                  rows={3}
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  className="input-field py-2 text-sm"
                  placeholder="Write follow-up notes or drafted reply..."
                />
                <label className="mt-2 inline-flex items-center gap-2 text-xs text-taupe">
                  <input
                    type="checkbox"
                    checked={isInternalNote}
                    onChange={(e) => setIsInternalNote(e.target.checked)}
                    className="accent-espresso"
                  />
                  Mark as internal note (private to admin)
                </label>
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelected(null)} className="btn-secondary">
                  Close
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  <Send className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
