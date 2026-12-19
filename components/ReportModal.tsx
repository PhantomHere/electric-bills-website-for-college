'use client';

import { ReactNode } from 'react';
import { Download, Printer } from 'lucide-react';
import { downloadCsv } from '@/lib/reports';
import { Button } from './Button';
import { Modal } from './Modal';
import { PrintPortal } from './PrintPortal';

// The window every report opens in: controls on top, a scrollable preview of
// the document, and the two actions — print (or save as PDF from the print
// dialog) and, for tables, a CSV download.
export function ReportModal({
  open,
  onClose,
  title,
  controls,
  paper,
  csv,
  fileName,
  loading,
  error,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  controls?: ReactNode;
  paper: ReactNode | null;
  csv?: { fileName: string; rows: (string | number)[][] } | null;
  fileName: string; // becomes the default name when saving as PDF
  loading: boolean;
  error: string | null;
}) {
  const ready = !!paper && !loading && !error;

  function print() {
    const previous = document.title;
    document.title = fileName;
    const restore = () => {
      document.title = previous;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    window.print();
  }

  return (
    <Modal open={open} onClose={onClose} title={title} size="xl">
      {controls && <div className="mb-4 grid gap-3 sm:grid-cols-2">{controls}</div>}

      <div className="max-h-[50vh] overflow-auto rounded-xl border border-[#e8e8e8] bg-white p-5 sm:p-6">
        {loading ? (
          <p className="py-10 text-center text-sm text-[#888]">Preparing the report…</p>
        ) : error ? (
          <p role="alert" className="rounded-xl bg-[#fde8e8] px-4 py-3 text-sm text-[#a02828]">{error}</p>
        ) : (
          paper
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#888]">In the print window, choose “Save as PDF” to download.</p>
        <div className="flex flex-wrap gap-2">
          {csv && (
            <Button variant="ghost" size="sm" disabled={!ready} onClick={() => downloadCsv(csv.fileName, csv.rows)}>
              <Download className="h-4 w-4" /> Download CSV
            </Button>
          )}
          <Button size="sm" disabled={!ready} onClick={print}>
            <Printer className="h-4 w-4" /> Print / Save as PDF
          </Button>
        </div>
      </div>

      {ready && <PrintPortal>{paper}</PrintPortal>}
    </Modal>
  );
}