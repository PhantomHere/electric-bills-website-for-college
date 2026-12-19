'use client';

import { useEffect, useState } from 'react';

interface ReportState<T> {
  loading: boolean;
  error: string | null;
  value: T | null;
}

// Runs a database report whenever `key` changes (and while `enabled`), and
// ignores answers that arrive after the inputs have already moved on.
export function useReport<T>(
  enabled: boolean,
  key: string,
  load: () => PromiseLike<{ data: unknown; error: { message: string } | null }>,
  parse: (rows: unknown[]) => T
): ReportState<T> {
  const [state, setState] = useState<ReportState<T>>({ loading: false, error: null, value: null });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    Promise.resolve(load()).then(({ data, error }) => {
      if (cancelled) return;
      if (error) setState({ loading: false, error: error.message, value: null });
      else setState({ loading: false, error: null, value: parse((data ?? []) as unknown[]) });
    });
    return () => {
      cancelled = true;
    };
    // `key` stands for the inputs that `load` closes over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, key]);

  return state;
}