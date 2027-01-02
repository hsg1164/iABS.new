import React, { useEffect, useRef } from 'react';

type Props = { lang: 'ar' | 'en' };

/**
 * Self-contained "60 days" archive embed (public/abs-sixty-embed-snippet.html).
 * Injected inline — its styles are scoped to #abs60 and it uses container
 * queries, so it adapts to the section width without an iframe.
 */
export default function Archive60(_props: Props) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || host.querySelector('#abs60')) return;
    let active = true;
    const added: Node[] = [];

    fetch('/abs-sixty-embed-snippet.html')
      .then((response) => response.text())
      .then((html) => {
        if (!active || !hostRef.current) return;
        const doc = new DOMParser().parseFromString(html, 'text/html');

        // Fonts + the scoped <style> block belong in <head>.
        doc.querySelectorAll('link, style').forEach((node) => {
          const el = document.importNode(node, true);
          document.head.appendChild(el);
          added.push(el);
        });

        const markup = doc.getElementById('abs60');
        const script = doc.querySelector('script');
        if (markup) hostRef.current.appendChild(document.importNode(markup, true));
        if (script) {
          const s = document.createElement('script');
          s.textContent = script.textContent || '';
          hostRef.current.appendChild(s);
          added.push(s);
        }
      })
      .catch(() => {});

    // Archive CTAs navigate to the clean /60day/ URL with the arrival-portal
    // flag. The messages archive is selected through a session flag so the
    // page URL stays clean (no index.html or hash).
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest?.('a[data-link]') as HTMLAnchorElement | null;
      if (!anchor) return;
      e.preventDefault();
      try {
        sessionStorage.setItem('abs60', '1');
        if (anchor.getAttribute('data-link') === 'msgs') sessionStorage.setItem('abs60tab', 'messages');
        else sessionStorage.removeItem('abs60tab');
      } catch {}
      window.location.href = '/60day/';
    };
    host.addEventListener('click', onClick);

    return () => {
      active = false;
      host.removeEventListener('click', onClick);
      added.forEach((node) => node.parentNode?.removeChild(node));
      host.querySelector('#abs60')?.remove();
      host.querySelectorAll('script').forEach((s) => s.remove());
    };
  }, []);

  return (
    <section
      ref={hostRef}
      id="archive60"
      className="archive60-reference"
      aria-label="أرشيف الإنجازات"
    />
  );
}
