'use client';

import { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

export function AiCompanion({ context }: { context: Record<string, unknown> }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
    { role: 'assistant', text: `Hi ${context.firstName ?? ''}! Ask me about your bills, readings, or tariffs.` },
  ]);
  const [loading, setLoading] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setMessages((m) => [...m, { role: 'user', text }]);
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, context }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`HTTP ${res.status}: ${errText}`);
      }

      const data = await res.json();
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: data.reply ?? 'Sorry, I could not answer right now.' },
      ]);
    } catch (err) {
      console.error('Assistant fetch failed:', err);
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: 'Failed to reach the assistant. Check the console / API logs.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {open && (
        <div className="mb-3 flex h-96 w-80 flex-col overflow-hidden rounded-2xl border border-[#e8e8e8] bg-white shadow-[0_16px_50px_rgba(0,0,0,0.12)]">
          <div className="flex items-center justify-between border-b border-[#f0f0f0] px-4 py-3">
            <span className="text-sm font-semibold">Volt Assistant</span>
            <button onClick={() => setOpen(false)} className="text-[#888] hover:text-black">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === 'user'
                    ? 'ml-8 rounded-2xl rounded-br-sm bg-black px-3 py-2 text-white'
                    : 'mr-8 rounded-2xl rounded-bl-sm bg-[#f3f4f6] px-3 py-2 text-[#1a1a1a]'
                }
              >
                {m.text}
              </div>
            ))}
            {loading && <p className="text-xs text-[#888]">Thinking…</p>}
          </div>
          <form onSubmit={send} className="flex items-center gap-2 border-t border-[#f0f0f0] p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask something…"
              className="flex-1 rounded-xl border border-[#e5e5e5] px-3 py-1.5 text-sm outline-none focus:border-black"
            />
            <button type="submit" disabled={loading} className="rounded-xl bg-black p-2 text-white disabled:opacity-50">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Open Volt Assistant"
        className="ml-auto flex h-12 w-12 items-center justify-center rounded-full bg-black text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>
    </div>
  );
}