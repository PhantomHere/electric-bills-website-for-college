// Helpers shared by every printable report: period choices, parsing the rows
// the database returns, totals, and CSV export. The numbers themselves are
// computed in the database (05_reports.sql, 10_report_statement.sql) so the
// website, the Excel/PDF reports and the SQL all agree.

import { formatDate } from './format';

// ---------- periods ----------

export interface Period {
  id: string;
  label: string;
  from: string; // ISO date, inclusive
  to: string; // ISO date, inclusive
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');
const lastDay = (year: number, month: number) => new Date(year, month, 0).getDate(); // month is 1-based

export function quarterPeriod(year: number, q: number): Period {
  const m1 = (q - 1) * 3 + 1;
  const m3 = m1 + 2;
  return {
    id: `${year}-Q${q}`,
    label: `Q${q} ${year} (${MON[m1 - 1]}–${MON[m3 - 1]})`,
    from: `${year}-${pad(m1)}-01`,
    to: `${year}-${pad(m3)}-${pad(lastDay(year, m3))}`,
  };
}

export function yearPeriod(year: number): Period {
  return { id: `${year}`, label: `${year} (whole year)`, from: `${year}-01-01`, to: `${year}-12-31` };
}

// The current quarter first, then going back in time.
export function recentQuarters(today: string, count = 8): Period[] {
  const [y, m] = today.split('-').map(Number);
  let year = y;
  let q = Math.ceil(m / 3);
  const out: Period[] = [];
  for (let i = 0; i < count; i++) {
    out.push(quarterPeriod(year, q));
    q -= 1;
    if (q === 0) {
      q = 4;
      year -= 1;
    }
  }
  return out;
}

export function periodOptions(today: string): Period[] {
  const year = Number(today.slice(0, 4));
  return [...recentQuarters(today, 8), yearPeriod(year), yearPeriod(year - 1)];
}

export const periodText = (from: string, to: string) => `${formatDate(from)} – ${formatDate(to)}`;

export type DebtPeriod = 'month' | 'quarter' | 'year';

// Mirrors how report_debts() turns a date + period kind into a range, so the
// heading is right even when the report has no rows.
export function debtRange(date: string, kind: DebtPeriod): { from: string; to: string } {
  const [y, m] = date.split('-').map(Number);
  if (kind === 'year') return { from: `${y}-01-01`, to: `${y}-12-31` };
  if (kind === 'quarter') {
    const q = quarterPeriod(y, Math.ceil(m / 3));
    return { from: q.from, to: q.to };
  }
  return { from: `${y}-${pad(m)}-01`, to: `${y}-${pad(m)}-${pad(lastDay(y, m))}` };
}

// ---------- rows from the database ----------

type N = number | string;
const num = (v: N | null | undefined) => Number(v ?? 0);
export const round2 = (n: number) => Math.round(n * 100) / 100;
const total = <T,>(rows: T[], pick: (r: T) => number) => round2(rows.reduce((s, r) => s + pick(r), 0));

export interface StatementLine {
  seq: number;
  date: string;
  kind: 'opening' | 'bill' | 'payment';
  description: string;
  charged: number;
  paid: number;
  balance: number;
}
interface StatementRaw { seq: N; line_date: string; kind: StatementLine['kind']; description: string; charged: N; paid: N; balance: N }

export function parseStatement(rows: unknown[]): StatementLine[] {
  return (rows as StatementRaw[]).map((r) => ({
    seq: num(r.seq), date: r.line_date, kind: r.kind, description: r.description,
    charged: num(r.charged), paid: num(r.paid), balance: num(r.balance),
  }));
}

export function statementTotals(lines: StatementLine[]) {
  const opening = lines.find((l) => l.kind === 'opening')?.balance ?? 0;
  const movements = lines.filter((l) => l.kind !== 'opening');
  return {
    opening,
    charged: total(movements, (l) => l.charged),
    paid: total(movements, (l) => l.paid),
    closing: lines.length ? lines[lines.length - 1].balance : 0,
  };
}

export interface SettlementRow {
  account: string; abonent: string; type: 'individual' | 'legal'; contract: string;
  opening: number; accrued: number; paid: number; closing: number;
}
interface SettlementRaw {
  account_number: string; abonent_name: string; abonent_type: 'individual' | 'legal'; contract_number: string;
  opening_balance: N; accrued: N; paid: N; closing_balance: N;
}

export function parseSettlements(rows: unknown[]): SettlementRow[] {
  return (rows as SettlementRaw[]).map((r) => ({
    account: r.account_number, abonent: r.abonent_name, type: r.abonent_type, contract: r.contract_number,
    opening: num(r.opening_balance), accrued: num(r.accrued), paid: num(r.paid), closing: num(r.closing_balance),
  }));
}

export const settlementTotals = (rows: SettlementRow[]) => ({
  opening: total(rows, (r) => r.opening), accrued: total(rows, (r) => r.accrued),
  paid: total(rows, (r) => r.paid), closing: total(rows, (r) => r.closing),
});

export interface DebtRow {
  account: string; abonent: string; contract: string; billed: number; paid: number; debt: number;
  overdue: number; current: number; advance: number; toPay: number;
}
interface DebtRaw {
  account_number: string; abonent_name: string; contract_number: string; billed: N; paid: N; debt: N;
  overdue: N; current_debt: N; advance: N; to_pay: N;
}

export function parseDebts(rows: unknown[]): DebtRow[] {
  return (rows as DebtRaw[]).map((r) => ({
    account: r.account_number, abonent: r.abonent_name, contract: r.contract_number,
    billed: num(r.billed), paid: num(r.paid), debt: num(r.debt), overdue: num(r.overdue),
    current: num(r.current_debt), advance: num(r.advance), toPay: num(r.to_pay),
  }));
}

export const debtTotals = (rows: DebtRow[]) => ({
  billed: total(rows, (r) => r.billed), paid: total(rows, (r) => r.paid), debt: total(rows, (r) => r.debt),
  overdue: total(rows, (r) => r.overdue), current: total(rows, (r) => r.current),
  advance: total(rows, (r) => r.advance), toPay: total(rows, (r) => r.toPay),
});

// ---------- CSV ----------
// Semicolon-separated with a decimal comma, which is what Excel expects under
// Russian regional settings (double-click opens it in proper columns). In an
// English-locale Excel use Data → From Text/CSV and choose the semicolon.

export const csvNumber = (n: number) => n.toFixed(2).replace('.', ',');

function csvCell(v: string | number): string {
  const s = String(v);
  return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: (string | number)[][]): string {
  return rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  // The BOM makes Excel read the file as UTF-8, so Cyrillic names survive.
  const blob = new Blob(['\uFEFF' + toCsv(rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
