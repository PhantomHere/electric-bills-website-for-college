'use client';

import { useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useData } from '@/lib/data-provider';
import { todayISO, formatDate, formatMoney } from '@/lib/format';
import { csvNumber, parseStatement, periodOptions, statementTotals } from '@/lib/reports';
import { useReport } from '@/lib/use-report';
import { PeriodFields, selectField, usePeriodChoice } from './PeriodFields';
import { ReportModal } from './ReportModal';
import { ReportPaper, td, tdR, th, thR } from './ReportPaper';

// Account statement for one contract: opening balance, every bill and payment
// in the period with a running balance, closing balance. Calculated by the
// database (report_statement), so it matches the staff reports exactly.
export function StatementModal({ contractIds, onClose }: { contractIds: string[] | null; onClose: () => void }) {
  const { data } = useData();
  const open = !!contractIds && contractIds.length > 0;
  const options = useMemo(() => periodOptions(todayISO()), []);
  const pc = usePeriodChoice(options, 0);
  const [picked, setPicked] = useState('');

  const cid = contractIds?.includes(picked) ? picked : contractIds?.[0] ?? '';
  const contract = data.contracts.find((c) => c.id === cid);
  const abonent = contract ? data.abonents.find((a) => a.id === contract.abonentId) : undefined;

  const { loading, error, value } = useReport(
    open && !!cid && pc.valid,
    `${cid}|${pc.range.from}|${pc.range.to}`,
    () => supabase.rpc('report_statement', { p_contract_id: Number(cid), p_from: pc.range.from, p_to: pc.range.to }),
    parseStatement
  );

  const lines = value ?? [];
  const t = statementTotals(lines);

  const paper = value ? (
    <ReportPaper
      title="Statement of account"
      period={pc.text}
      facts={[
        ['Abonent', abonent?.fullName ?? '—'],
        ['Account number', abonent?.accountNumber ?? '—'],
        ['Contract', contract?.contractNumber ?? '—'],
        ['Address', contract?.address ?? '—'],
      ]}
    >
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className={th}>Date</th>
            <th className={th}>Description</th>
            <th className={thR}>Charged</th>
            <th className={thR}>Paid</th>
            <th className={thR}>Balance</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.seq} className={l.kind === 'opening' ? 'italic text-[#555]' : ''}>
              <td className={`${td} whitespace-nowrap`}>{formatDate(l.date)}</td>
              <td className={td}>{l.description}</td>
              <td className={tdR}>{l.charged ? formatMoney(l.charged) : ''}</td>
              <td className={tdR}>{l.paid ? formatMoney(l.paid) : ''}</td>
              <td className={tdR}>{formatMoney(l.balance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {lines.length <= 1 && <p className="mt-3 text-sm text-[#666]">No bills or payments in this period.</p>}

      <dl className="ml-auto mt-5 w-full max-w-xs space-y-1 text-sm">
        <div className="flex justify-between"><dt>Opening balance</dt><dd>{formatMoney(t.opening)}</dd></div>
        <div className="flex justify-between"><dt>Charged in period</dt><dd>{formatMoney(t.charged)}</dd></div>
        <div className="flex justify-between"><dt>Paid in period</dt><dd>{formatMoney(t.paid)}</dd></div>
        <div className="flex justify-between border-t border-[#1a1a1a] pt-1 text-base font-bold">
          <dt>Closing balance</dt><dd>{formatMoney(t.closing)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-[11px] text-[#777]">
        A positive balance is the amount owed; a negative balance is an overpayment (credit). Bills are counted on the
        last day of their billing period, and only successful payments are included.
      </p>
    </ReportPaper>
  ) : null;

  const csvRows: (string | number)[][] = [
    ['Date', 'Description', 'Charged', 'Paid', 'Balance'],
    ...lines.map((l) => [l.date, l.description, csvNumber(l.charged), csvNumber(l.paid), csvNumber(l.balance)]),
  ];
  const base = `${contract?.contractNumber ?? 'contract'} ${pc.range.from} to ${pc.range.to}`;

  return (
    <ReportModal
      open={open}
      onClose={onClose}
      title="Statement of account"
      controls={
        <>
          {contractIds && contractIds.length > 1 && (
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[#444]">Contract</span>
              <select className={selectField} value={cid} onChange={(e) => setPicked(e.target.value)}>
                {contractIds.map((id) => {
                  const c = data.contracts.find((x) => x.id === id);
                  return <option key={id} value={id}>{c ? `${c.contractNumber} — ${c.address}` : id}</option>;
                })}
              </select>
            </label>
          )}
          <PeriodFields options={options} choice={pc} />
        </>
      }
      paper={paper}
      csv={value ? { fileName: `Statement ${base}.csv`, rows: csvRows } : null}
      fileName={`Statement ${base}`}
      loading={loading}
      error={pc.valid ? error : 'The end date must be on or after the start date.'}
    />
  );
}
