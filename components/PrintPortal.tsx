'use client';

import { ReactNode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

// Renders its children into a plain <div class="print-root"> on <body>. On
// screen it's hidden; when printing, it's the only thing left (globals.css).
export function PrintPortal({ children }: { children: ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const div = document.createElement('div');
    div.className = 'print-root';
    document.body.appendChild(div);
    setEl(div);
    return () => {
      document.body.removeChild(div);
    };
  }, []);

  return el ? createPortal(children, el) : null;
}
