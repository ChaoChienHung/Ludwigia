import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PortalItem } from './types/portal';
import { TopBar } from './components/TopBar';
import { PanoramicStage } from './components/PanoramicStage';
import { WarpTransition, warmUpDestination } from './components/WarpTransition';
import { wonderlandAudio } from './utils/audio';
import { fmt, UI, useLang } from './i18n';
import { useCipherMode } from './cipherMode';
import { loadPortals } from './data/portalsData';


export default function App() {
  const lang = useLang();
  const cipherMode = useCipherMode();
  const [allPortals, setAllPortals] = useState<PortalItem[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const visiblePortals = React.useMemo(
    () => (allPortals || []).filter(portal => cipherMode || !portal.cipherOnly),
    [allPortals, cipherMode],
  );

  useEffect(() => {
    let cancelled = false;
    loadPortals()
      .then((portals) => { if (!cancelled) setAllPortals(portals); })
      .catch(() => { if (!cancelled) setLoadError(true); });
    return () => { cancelled = true; };
  }, []);
  const [warpPortal, setWarpPortal] = useState<PortalItem | null>(null);
  const [warpOrigin, setWarpOrigin] = useState<{ x: number; y: number } | null>(null);
  // Where the last click / tap happened, so the warp can grow out of that door
  const lastPointerRef = useRef<{ x: number; y: number; t: number } | null>(null);
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      lastPointerRef.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    };
    window.addEventListener('pointerdown', onDown, { capture: true });
    return () => window.removeEventListener('pointerdown', onDown, { capture: true });
  }, []);
  const [sealedPortal, setSealedPortal] = useState<PortalItem | null>(null);
  const [activePortalId, setActivePortalId] = useState<string | null>(null);
  const [scrollTargetX, setScrollTargetX] = useState<number | null>(null);
  // The hall fills the space between the site's fixed navbar and (on phones) its bottom nav.
  useEffect(() => {
    const root = document.documentElement;
    const measure = () => {
      const nav = document.querySelector<HTMLElement>('nav.custom-nav');
      const bottom = document.getElementById('mobile-bottom-nav');
      const bottomVisible = bottom && getComputedStyle(bottom).display !== 'none';
      root.style.setProperty('--portal-top', `${nav ? nav.getBoundingClientRect().bottom : 0}px`);
      root.style.setProperty('--portal-bottom', `${bottomVisible ? bottom.getBoundingClientRect().height : 0}px`);
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    const observeShell = () => {
      document.querySelectorAll('nav.custom-nav, #mobile-bottom-nav').forEach((el) => ro?.observe(el));
      measure();
    };
    observeShell();
    // The site runtime adds the mobile bottom nav after load
    const mo = new MutationObserver(observeShell);
    mo.observe(document.body, { childList: true });
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Browsers only allow audio after a gesture, so ambience starts on the first one.
  useEffect(() => {
    const start = () => wonderlandAudio.startAmbient();
    window.addEventListener('pointerdown', start, { once: true });
    window.addEventListener('keydown', start, { once: true });
    return () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
  }, []);

  // Clicking a portal warps straight into its realm (no info panel). Portals without a
  // destination are sealed: they only show a short notice.
  const handleSelectPortal = useCallback((portal: PortalItem) => {
    if (portal.targetUrl) {
      wonderlandAudio.playPortalWarp();
      const p = lastPointerRef.current;
      // Keyboard activation has no recent pointer: grow from the screen centre
      setWarpOrigin(p && performance.now() - p.t < 1500 ? { x: p.x, y: p.y } : null);
      setWarpPortal(portal);
    } else {
      wonderlandAudio.playNavClick();
      setSealedPortal(portal);
    }
  }, []);

  const handleCancelWarp = useCallback(() => setWarpPortal(null), []);
  const handleHoverPortal = useCallback(
    (id: string | null) => {
      setActivePortalId(id);
      if (id) warmUpDestination(allPortals?.find((p) => p.id === id)?.targetUrl);
    },
    [allPortals],
  );
  const handleScrollTargetDone = useCallback(() => setScrollTargetX(null), []);

  // Coming back with the browser Back button can restore this page from the bfcache with the
  // warp overlay still mounted; clear it so the lobby is usable again.
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setWarpPortal(null);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  useEffect(() => {
    if (!sealedPortal) return;
    const t = window.setTimeout(() => setSealedPortal(null), 2200);
    return () => window.clearTimeout(t);
  }, [sealedPortal]);

  const handleResetView = () => {
    setScrollTargetX(0);
    wonderlandAudio.playNavClick();
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[var(--bg-alt)] text-[var(--ap-text)] select-none">
      <main className="w-full h-full">
        {loadError && (
          <p className="ap-panel ap-body mx-auto mt-10 max-w-md px-5 py-4 text-center" role="alert">
            {UI.loadError[lang]}
          </p>
        )}
        {visiblePortals.length > 0 && <PanoramicStage
          lang={lang}
          portals={visiblePortals}
          onSelectPortal={handleSelectPortal}
          activePortalId={activePortalId}
          onHoverPortal={handleHoverPortal}
          scrollTargetX={scrollTargetX}
          onScrollTargetDone={handleScrollTargetDone}
        />}
        <TopBar lang={lang} onResetView={handleResetView} portals={visiblePortals} />
      </main>

      {/* Warp transition (~0.5s, grows out of the clicked door; Esc / button to cancel) */}
      {warpPortal && <WarpTransition portal={warpPortal} lang={lang} origin={warpOrigin} onCancel={handleCancelWarp} />}

      {/* Sealed portal notice */}
      {sealedPortal && (
        <div
          className="ap-panel ap-body fixed top-[72px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full animate-modal-in pointer-events-none"
          role="status"
          aria-live="polite"
        >
          {fmt(UI.sealedNotice[lang], { name: sealedPortal.name[lang] })}
        </div>
      )}

    </div>
  );
}
