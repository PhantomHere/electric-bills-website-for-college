'use client';

import { useState } from 'react';
import { Period, periodText } from '@/lib/reports';

const field =
  'w-full rounded-xl border border-[#ddd] bg-white px-4 py-3 text-sm text-[#1a1a1a] outline-none transition-colors focus:border-black';

// State for "pick a quarter / year, or a custom range".
export function usePeriodChoice(options: Period[], defaultIndex = 0) {
  const start = options[Math.min(defaultIndex, options.length - 1)];
  const [id, setId] = useState(start.id);
  const [from, setFrom] = useState(start.from);
  const [to, setTo] = useState(start.to);

  const chosen = options.find((o) => o.id === id);
  const range = id === 'custom' || !chosen ? { from, to } : { from: chosen.from, to: chosen.to };
  const valid = !!range.from && !!range.to && range.to >= range.from;

  return { id, setId, from, setFrom, to, setTo, range, valid, text: periodText(range.from, range.to) };
}

export function PeriodFields({
  options,
  choice,
}: {
  options: Period[];
  choice: ReturnType<typeof usePeriodChoice>;
}) {
  return (
    <>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-[#444]">Period</span>
        <select className={field} value={choice.id} onChange={(e) => choice.setId(e.target.value)}>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
          <option value="custom">Custom range…</option>
        </select>
      </label>
      {choice.id === 'custom' && (
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[#444]">From</span>
            <input type="date" className={field} value={choice.from} onChange={(e) => choice.setFrom(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[#444]">To</span>
            <input type="date" className={field} value={choice.to} onChange={(e) => choice.setTo(e.target.value)} />
          </label>
        </div>
      )}
    </>
  );
}

export const selectField = field;