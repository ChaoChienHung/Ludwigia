import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PortalItem } from '../types/portal';
import { Lang, UI } from '../i18n';

interface WarpTransitionProps {
  portal: PortalItem;
  lang: Lang;
  /** Screen point the warp grows from (the click on the door); defaults to the screen centre. */
  origin: { x: number; y: number } | null;
  onCancel: () => void;
}

// The portal's colour grows out of the clicked door until it fills the screen, then the browser
// navigates. Short on purpose: the click *is* the decision. Only transform and opacity animate,
// so the effect stays on the compositor. Esc or the cancel button stops it.
export const WARP_DURATION_MS = 520;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const warmed = new Set<string>();

/** Start fetching a destination early (on hover / click) so the next page appears quickly. */
export function warmUpDestination(url: string | undefined): void {
  if (!url || warmed.has(url) || typeof document === 'undefined') return;
  warmed.add(url);
  const link = document.createElement('link');
  let external = false;
  try {
    external = new URL(url, window.location.href).origin !== window.location.origin;
  } catch {
    return;
  }
  if (external) {
    link.rel = 'preconnect';
    link.href = new URL(url, window.location.href).origin;
  } else {
    link.rel = 'prefetch';
    link.href = url;
  }
  document.head.appendChild(link);
}

export const WarpTransition: React.FC<WarpTransitionProps> = ({ portal, lang, origin, onCancel }) => {
  const cancelledRef = useRef(false);
  const [reduced] = useState(prefersReducedMotion);

  useEffect(() => {
    cancelledRef.current = false;
    const target = portal.targetUrl;
    warmUpDestination(target);
    const delay = reduced ? 120 : WARP_DURATION_MS;
    const timer = window.setTimeout(() => {
      if (!cancelledRef.current && target) window.location.assign(target);
    }, delay);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelledRef.current = true;
        window.clearTimeout(timer);
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [portal, onCancel, reduced]);

  // A circle centred on the origin, big enough to cover the farthest corner, scaled up from ~0.
  const circle = useMemo(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = origin?.x ?? w / 2;
    const y = origin?.y ?? h / 2;
    const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 2;
    return { left: x - r, top: y - r, size: r * 2 };
  }, [origin]);

  const [c0, c1, c2] = portal.colors.vortexGradient;
  const dest = portal.destination?.[lang] ?? portal.name[lang];

  return (
    <div className="portal-warp fixed inset-0 z-[60] overflow-hidden select-none" role="status" aria-live="polite">
      <div
        className={`absolute rounded-full ${reduced ? 'animate-warp-fade' : 'animate-warp-grow'}`}
        style={{
          left: circle.left,
          top: circle.top,
          width: circle.size,
          height: circle.size,
          background: `radial-gradient(circle, ${c0} 0%, ${c0} 38%, ${c1} 62%, ${c2} 100%)`,
        }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center px-6 animate-warp-label">
        <span className="ap-caption uppercase tracking-[0.2em] portal-warp-kicker">{UI.warping[lang]}</span>
        <span className="ap-display portal-warp-dest">{dest}</span>
        <button
          type="button"
          onClick={() => {
            cancelledRef.current = true;
            onCancel();
          }}
          className="ap-chip mt-4"
        >
          {UI.cancelWarp[lang]}
        </button>
      </div>
    </div>
  );
};
