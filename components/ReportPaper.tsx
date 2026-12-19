'use client';

import { ReactNode } from 'react';
import { Zap } from 'lucide-react';
import { useSession } from '@/lib/session-provider';
import { formatDateTime } from '@/lib/format';

// The "sheet of paper" every report is laid out on: letterhead, title,
// optional key facts, the body, and a footer. Used for the on-screen preview
// and again for the printed copy.
export function ReportPaper({
  title,
  period,
  facts,
  wide = false,
  children,
}: {
  title: string;
  period?: string;
  facts?: [string, string][];
  wide?: boolean; // print on a landscape page
  children: ReactNode;
}) {
  const { account } = useSession();

  return (
    <article className={`text-[13px] leading-snug text-[#1a1a1a] ${wide ? 'report-wide' : ''}`}>
      <header className="flex items-start justify-between gap-6 border-b-2 border-[#1a1a1a] pb-4">
        <div className="flex items-center gap-2.5 text-lg font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1a1a1a]">
            <Zap className="h-4 w-4" fill="currentColor" strokeWidth={0} />
          </span>
          Volt
        </div>
        <p className="text-right text-xs text-[#555]">
          Generated {formatDateTime(new Date().toISOString())}
          {account ? ` by ${account.fullName}` : ''}
        </p>
      </header>

      <h2 className="mt-5 text-xl font-bold tracking-tight">{title}</h2>
      {period && <p className="mt-0.5 text-sm text-[#555]">{period}</p>}

      {facts && facts.length > 0 && (
        <dl className="mt-4 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
          {facts.map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <dt className="shrink-0 text-[#666]">{k}:</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-5">{children}</div>

      <footer className="mt-8 border-t border-[#ccc] pt-3 text-[11px] text-[#777]">
        Volt — demo data, not an official document. No real payments are taken.
      </footer>
    </article>
  );
}

// Shared table look for report bodies.
export const th = 'border-b border-[#1a1a1a] px-2 py-1.5 text-left text-[11px] font-semibold uppercase tracking-wide';
export const thR = `${th} text-right`;
export const td = 'border-b border-[#e5e5e5] px-2 py-1.5 align-top';
export const tdR = `${td} text-right tabular-nums`;