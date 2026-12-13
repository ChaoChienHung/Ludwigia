import React, { useRef, useState, useEffect, useCallback, useLayoutEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Play,
  Pause,
} from 'lucide-react';
import { PortalItem } from '../types/portal';
import { TimePhase, TIME_PHASE_CONFIGS } from '../types/timeCycle';
import { PortalComponent } from './PortalComponent';
import { ParallaxBackground } from './ParallaxBackground';
import { wonderlandAudio } from '../utils/audio';
import { fmt, Lang, UI } from '../i18n';

interface PanoramicStageProps {
  lang: Lang;
  portals: PortalItem[];
  onSelectPortal: (portal: PortalItem) => void;
  activePortalId: string | null;
  onHoverPortal: (id: string | null) => void;
  scrollTargetX: number | null;
  onScrollTargetDone: () => void;
}

const STAGE_WIDTH = 3400;
const SCROLL_STEP = 620;
const CYCLE_ORDER: TimePhase[] = ['dawn', 'day', 'dusk', 'night'];
const AUTO_CYCLE_DURATION_MS = 20000;

export const PanoramicStage: React.FC<PanoramicStageProps> = ({
  lang,
  portals,
  onSelectPortal,
  activePortalId,
  onHoverPortal,
  scrollTargetX,
  onScrollTargetDone,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState(1200);
  const [stageHeight, setStageHeight] = useState(800);

  // Global Day / Night Cycle
  // Opens on the time of day that matches the site theme: daylight for the light theme
  const [timePhase, setTimePhase] = useState<TimePhase>(() =>
    document.documentElement.classList.contains('light-theme') ? 'day' : 'night',
  );
  const [isAutoCycling, setIsAutoCycling] = useState<boolean>(false);
  const [cycleProgress, setCycleProgress] = useState<number>(0);
  const [isHudOpen, setIsHudOpen] = useState<boolean>(false);

  // --- Camera ---------------------------------------------------------------------------
  // The camera position lives in refs and is written straight to the DOM (stage track,
  // parallax layers, minimap indicator) once per animation frame. React only re-renders when
  // something it shows changes: the portal nearest the centre or whether an arrow is usable.
  // All motion is time-based, so it feels the same on 60 Hz and 120 Hz screens.
  const xRef = useRef(0); // current camera x (may overshoot the edges while dragging)
  const velocityRef = useRef(0); // px per ms, used for release inertia
  const targetRef = useRef<number | null>(null); // eased destination (arrows, minimap, wheel notches)
  const maxScrollRef = useRef(STAGE_WIDTH - 1200);
  const viewportWidthRef = useRef(1200);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const parallaxRef = useRef<Array<{ el: HTMLElement; factor: number }>>([]);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startScroll: number;
    moved: boolean;
    samples: Array<{ t: number; x: number }>;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [coarse, setCoarse] = useState({ centre: 0, canLeft: false, canRight: true });

  const clamp = (x: number) => Math.max(0, Math.min(maxScrollRef.current, x));
  // Past an edge the stage follows the finger at 40% (rubber band)
  const rubberBand = (x: number) => {
    const max = maxScrollRef.current;
    if (x < 0) return x * 0.4;
    if (x > max) return max + (x - max) * 0.4;
    return x;
  };

  const nearestIndexAt = useCallback((x: number) => {
    const centre = x + viewportWidthRef.current / 2;
    let best = 0;
    for (let i = 1; i < portals.length; i++) {
      if (Math.abs(portals[i].x - centre) < Math.abs(portals[best].x - centre)) best = i;
    }
    return best;
  }, [portals]);

  const render = useCallback((x: number) => {
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${-x}px, 0, 0)`;
    for (const layer of parallaxRef.current) {
      layer.el.style.transform = `translate3d(${-x * layer.factor}px, 0, 0)`;
    }
    if (indicatorRef.current) {
      // translateX(%) is relative to the indicator's own width (viewport / stage)
      indicatorRef.current.style.transform = `translateX(${(clamp(x) / Math.max(1, viewportWidthRef.current)) * 100}%)`;
    }
    const centre = nearestIndexAt(x);
    const canLeft = x > 15;
    const canRight = x < maxScrollRef.current - 15;
    setCoarse((prev) =>
      prev.centre === centre && prev.canLeft === canLeft && prev.canRight === canRight
        ? prev
        : { centre, canLeft, canRight },
    );
  }, [nearestIndexAt]);

  const frame = useCallback((now: number) => {
    rafRef.current = null;
    const dt = Math.min(32, Math.max(1, now - (lastFrameRef.current || now - 16)));
    lastFrameRef.current = now;
    let x = xRef.current;
    let moving = false;

    if (dragRef.current) {
      // Pointer handlers already wrote the latest position; just draw it.
    } else if (targetRef.current !== null) {
      // Exponential ease toward the target: no overshoot, no bounce-back.
      const target = targetRef.current;
      x += (target - x) * (1 - Math.exp(-dt / 110));
      if (Math.abs(target - x) < 0.25) {
        x = target;
        targetRef.current = null;
      } else moving = true;
    } else if (Math.abs(velocityRef.current) > 0.01) {
      // Release inertia with friction; past an edge, ease back inside.
      x += velocityRef.current * dt;
      velocityRef.current *= Math.exp(-dt / 280);
      if (x < 0 || x > maxScrollRef.current) {
        velocityRef.current = 0;
        targetRef.current = clamp(x);
      }
      moving = true;
    } else if (x < 0 || x > maxScrollRef.current) {
      targetRef.current = clamp(x);
      moving = true;
    }

    xRef.current = x;
    render(x);
    if (moving) rafRef.current = requestAnimationFrame(frame);
    else lastFrameRef.current = 0;
  }, [render]);

  const requestFrame = useCallback(() => {
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(frame);
  }, [frame]);

  const glideTo = useCallback((x: number) => {
    velocityRef.current = 0;
    targetRef.current = clamp(x);
    requestFrame();
  }, [requestFrame]);

  useEffect(() => () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
  }, []);

  // Measure viewport and stage dimensions
  const updateMetrics = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    const newMax = Math.max(0, STAGE_WIDTH - vw);
    viewportWidthRef.current = vw;
    maxScrollRef.current = newMax;
    setViewportWidth(vw);
    setStageHeight(vh);
    if (xRef.current > newMax) xRef.current = newMax;
    requestFrame();
  }, [requestFrame]);

  useEffect(() => {
    updateMetrics();
    window.addEventListener('resize', updateMetrics);
    return () => window.removeEventListener('resize', updateMetrics);
  }, [updateMetrics]);

  // The parallax layers are remounted when the time phase changes: collect them again and
  // place them at the current camera position before the browser paints.
  useLayoutEffect(() => {
    const root = rootRef.current;
    parallaxRef.current = root
      ? Array.from(root.querySelectorAll<HTMLElement>('[data-parallax]')).map((el) => ({
          el,
          factor: Number(el.dataset.parallax) || 0,
        }))
      : [];
    render(xRef.current);
  }, [timePhase, render]);

  // Handle external scroll target (TopBar "back to start")
  useEffect(() => {
    if (scrollTargetX !== null) {
      glideTo(scrollTargetX - viewportWidthRef.current / 2);
      onScrollTargetDone();
    }
  }, [scrollTargetX, onScrollTargetDone, glideTo]);

  // --- Phone layout: swipe / arrows move one portal at a time (card-style browsing) ---
  const [isPhone, setIsPhone] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767.98px)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767.98px)');
    const onChange = (e: MediaQueryListEvent) => setIsPhone(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const snapToPortal = useCallback(
    (index: number) => {
      const i = Math.max(0, Math.min(portals.length - 1, index));
      glideTo(portals[i].x - viewportWidthRef.current / 2);
    },
    [glideTo, portals],
  );

  // Arrow index uses the destination when a glide is already under way, so quick taps add up.
  const currentIndex = () => nearestIndexAt(targetRef.current ?? xRef.current);

  const panLeft = () => {
    wonderlandAudio.playNavClick();
    if (isPhone) return snapToPortal(currentIndex() - 1);
    glideTo((targetRef.current ?? xRef.current) - SCROLL_STEP);
  };

  const panRight = () => {
    wonderlandAudio.playNavClick();
    if (isPhone) return snapToPortal(currentIndex() + 1);
    glideTo((targetRef.current ?? xRef.current) + SCROLL_STEP);
  };

  // Phones open on the first portal centred
  const didInitialSnapRef = useRef(false);
  useEffect(() => {
    if (isPhone && !didInitialSnapRef.current && viewportWidth < 768) {
      didInitialSnapRef.current = true;
      snapToPortal(0);
    }
  }, [isPhone, viewportWidth, snapToPortal]);

  // --- Drag (mouse, pen and touch share one pointer path) ---
  // A drag may start anywhere, including on a portal; once it moves more than a few pixels the
  // click that follows is swallowed, so dragging never opens a portal by accident.
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || dragRef.current) return;
    if ((e.target as HTMLElement).closest('button, a, [data-no-drag]')) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startScroll: xRef.current,
      moved: false,
      samples: [{ t: e.timeStamp, x: e.clientX }],
    };
    targetRef.current = null;
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(dx) < 6) return;
      drag.moved = true;
      setIsDragging(true);
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        /* pointer already gone */
      }
    }
    drag.samples.push({ t: e.timeStamp, x: e.clientX });
    while (drag.samples.length > 2 && e.timeStamp - drag.samples[0].t > 100) drag.samples.shift();
    xRef.current = rubberBand(drag.startScroll - dx);
    requestFrame();
  };

  const endDrag = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (!drag.moved) return; // a plain click: let it through
    setIsDragging(false);
    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);

    // Release velocity from the last ~100 ms of movement
    const first = drag.samples[0];
    const last = drag.samples[drag.samples.length - 1];
    const span = last.t - first.t;
    const v = span > 0 && e.timeStamp - last.t < 80 ? -(last.x - first.x) / span : 0;

    if (isPhone) {
      const from = nearestIndexAt(drag.startScroll);
      const dx = e.clientX - drag.startX;
      const flick = Math.abs(v) > 0.35;
      const dir = dx < -40 || (flick && v > 0) ? 1 : dx > 40 || (flick && v < 0) ? -1 : 0;
      snapToPortal(dir ? from + dir : nearestIndexAt(xRef.current));
      return;
    }
    velocityRef.current = Math.max(-4, Math.min(4, v));
    requestFrame();
  };

  const handleClickCapture = (e: React.MouseEvent) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      e.stopPropagation();
      e.preventDefault();
    }
  };

  // Wheel / trackpad. Trackpads send many small deltas with their own momentum, so they move the
  // camera directly; a mouse wheel sends big notches, which glide.
  const handleWheel = (e: React.WheelEvent) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!delta) return;
    const pixels = e.deltaMode === 1 ? delta * 40 : e.deltaMode === 2 ? delta * viewportWidthRef.current : delta;
    const isNotch = e.deltaMode !== 0 || (Math.abs(pixels) >= 50 && Number.isInteger(pixels));
    if (isNotch) {
      glideTo((targetRef.current ?? xRef.current) + pixels * 1.2);
      return;
    }
    targetRef.current = null;
    velocityRef.current = 0;
    xRef.current = clamp(xRef.current + pixels);
    requestFrame();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input, textarea')) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      panLeft();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      panRight();
    }
  };

  // Day/Night Auto-cycle timer
  useEffect(() => {
    if (!isAutoCycling) {
      setCycleProgress(0);
      return;
    }

    const intervalStep = 250;
    const progressIncrement = (intervalStep / AUTO_CYCLE_DURATION_MS) * 100;

    const timer = setInterval(() => {
      setCycleProgress((prev) => {
        if (prev + progressIncrement >= 100) {
          setTimePhase((curr) => {
            const nextIdx = (CYCLE_ORDER.indexOf(curr) + 1) % CYCLE_ORDER.length;
            return CYCLE_ORDER[nextIdx];
          });
          return 0;
        }
        return prev + progressIncrement;
      });
    }, intervalStep);

    return () => clearInterval(timer);
  }, [isAutoCycling]);

  const handlePhaseSelect = (phase: TimePhase) => {
    wonderlandAudio.playNavClick();
    setTimePhase(phase);
    setCycleProgress(0);
  };

  const canScrollLeft = coarse.canLeft;
  const canScrollRight = coarse.canRight;
  const centreIndex = Math.min(coarse.centre, portals.length - 1);
  const centrePortal = portals[centreIndex];

  const getTimePhaseIcon = (phase: TimePhase) => {
    const cls = 'w-4 h-4';
    switch (phase) {
      case 'dawn':
        return <Sunrise className={cls} aria-hidden="true" />;
      case 'day':
        return <Sun className={cls} aria-hidden="true" />;
      case 'dusk':
        return <Sunset className={cls} aria-hidden="true" />;
      case 'night':
        return <Moon className={cls} aria-hidden="true" />;
    }
  };

  // Path connecting the portals: one thin dashed line in the site accent (no multi-colour
  // gradient, no glow filter, no animation)
  const leyLineSplinePath = useMemo(() => {
    const nodes = portals.map((p) => ({ x: p.x, y: (p.yPercent / 100) * stageHeight }));
    if (nodes.length < 2) return '';
    let d = `M ${nodes[0].x} ${nodes[0].y}`;
    for (let i = 0; i < nodes.length - 1; i++) {
      const p1 = nodes[i];
      const p2 = nodes[i + 1];
      const dx = p2.x - p1.x;
      d += ` C ${p1.x + dx * 0.5} ${p1.y}, ${p2.x - dx * 0.5} ${p2.y}, ${p2.x} ${p2.y}`;
    }
    return d;
  }, [stageHeight, portals]);

  return (
    <div
      ref={rootRef}
      className="portal-stage relative w-full h-full overflow-hidden select-none"
      data-dragging={isDragging ? 'true' : 'false'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      onClickCapture={handleClickCapture}
      style={{ cursor: isDragging ? 'grabbing' : 'grab', touchAction: 'none' }}
    >
      <ParallaxBackground stageWidth={STAGE_WIDTH} timePhase={timePhase} />

      {/* Viewport; the track inside is moved by the camera (transform, no scrolling) */}
      <div ref={containerRef} className="w-full h-full overflow-hidden relative z-10">
        <div ref={trackRef} className="relative h-full pointer-events-none will-change-transform" style={{ width: `${STAGE_WIDTH}px` }}>
          <svg
            className="absolute inset-0 pointer-events-none z-10 overflow-visible"
            width={STAGE_WIDTH}
            height={stageHeight}
            style={{ width: `${STAGE_WIDTH}px`, height: `${stageHeight}px` }}
            aria-hidden="true"
          >
            <path
              d={leyLineSplinePath}
              fill="none"
              stroke="var(--ap-accent)"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              strokeDasharray="2 8"
              strokeLinecap="round"
            />
            {portals.map((p) => (
              <circle
                key={`node-${p.id}`}
                cx={p.x}
                cy={(p.yPercent / 100) * stageHeight}
                r="3"
                fill={p.targetUrl ? 'var(--ap-accent)' : 'rgba(255,255,255,0.35)'}
              />
            ))}
          </svg>

          {portals.map((portal) => (
            <div key={portal.id} className="pointer-events-auto">
              <PortalComponent
                portal={portal}
                lang={lang}
                onSelect={onSelectPortal}
                isHovered={activePortalId === portal.id}
                onHoverChange={onHoverPortal}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Time of day: a single chip by default; expands into a small panel on demand */}
      <div className="absolute top-4 right-4 md:right-6 z-40">
        {isHudOpen ? (
          <div className="ap-panel p-3 flex flex-col gap-3 w-[248px]" role="group" aria-label={UI.timeOfDay[lang]}>
            <div className="flex items-center justify-between gap-2">
              <span className="ap-caption">{UI.timeOfDay[lang]}</span>
              <button
                type="button"
                onClick={() => setIsHudOpen(false)}
                className="ap-chip ap-chip--icon"
                title={UI.closeHud[lang]}
                aria-label={UI.closeHud[lang]}
              >
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {CYCLE_ORDER.map((phase) => (
                <button
                  key={phase}
                  type="button"
                  onClick={() => handlePhaseSelect(phase)}
                  aria-pressed={timePhase === phase}
                  className="ap-chip ap-chip--icon !w-full"
                  title={UI.phase[phase][lang]}
                  aria-label={UI.phase[phase][lang]}
                >
                  {getTimePhaseIcon(phase)}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIsAutoCycling(!isAutoCycling)}
              aria-pressed={isAutoCycling}
              className="ap-chip !justify-start"
              title={isAutoCycling ? UI.pauseCycle[lang] : UI.resumeCycle[lang]}
            >
              {isAutoCycling ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
              <span>{UI.autoCycle[lang]}</span>
            </button>
            {isAutoCycling && (
              <div className="h-0.5 w-full rounded-full bg-[var(--ap-fill)] overflow-hidden" aria-hidden="true">
                <div
                  className="h-full w-full origin-left bg-[var(--ap-accent)] transition-transform duration-200 ease-linear"
                  style={{ transform: `scaleX(${cycleProgress / 100})` }}
                />
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsHudOpen(true)}
            className="ap-chip"
            title={UI.openHud[lang]}
            aria-label={`${UI.timeOfDay[lang]}: ${UI.phase[timePhase][lang]}`}
            aria-expanded={false}
          >
            {getTimePhaseIcon(timePhase)}
            <span className="hidden sm:inline">{UI.phase[timePhase][lang]}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--ap-text-muted)]" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Side arrows (desktop: pan a screen; phone: previous / next portal) */}
      <button
        type="button"
        onClick={panLeft}
        disabled={!canScrollLeft}
        className="ap-chip ap-chip--lg ap-chip--icon absolute left-4 top-1/2 -translate-y-1/2 z-40"
        aria-label={UI.panLeft[lang]}
        title={UI.panLeft[lang]}
      >
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={panRight}
        disabled={!canScrollRight}
        className="ap-chip ap-chip--lg ap-chip--icon absolute right-4 top-1/2 -translate-y-1/2 z-40"
        aria-label={UI.panRight[lang]}
        title={UI.panRight[lang]}
      >
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>

      {/* Bottom: phone = current portal card + dots; desktop = minimap */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-32px)] max-w-xl flex flex-col gap-2">
        {isPhone && (
          <div className="ap-panel px-4 py-3 flex items-center gap-3">
            <span className="text-base text-[var(--ap-text-muted)]" aria-hidden="true">
              {centrePortal.signpost.runeSymbol}
            </span>
            <div className="flex-1 min-w-0">
              <div className="ap-title truncate">
                {centrePortal.targetUrl ? centrePortal.destination?.[lang] : centrePortal.name[lang]}
              </div>
              <div className="ap-caption truncate">
                {centrePortal.targetUrl ? centrePortal.name[lang] : UI.sealed[lang]} · {centreIndex + 1}/{portals.length}
              </div>
            </div>
            {centrePortal.targetUrl ? (
              <button type="button" onClick={() => onSelectPortal(centrePortal)} className="ap-btn-primary !h-9 !px-4">
                {UI.enter[lang]}
              </button>
            ) : (
              <span className="ap-caption">{UI.sealed[lang]}</span>
            )}
          </div>
        )}

        <div className="ap-panel px-4 py-2 flex flex-col gap-1">
          <div className="relative h-5 w-full">
            {/* Viewport indicator */}
            <div
              ref={indicatorRef}
              className="absolute top-0 bottom-0 left-0 rounded-full border border-[var(--ap-border-strong)] bg-[var(--ap-fill)] pointer-events-none"
              style={{ width: `${(viewportWidth / STAGE_WIDTH) * 100}%` }}
            />
            {portals.map((p, i) => {
              const isActive = activePortalId === p.id || (isPhone && i === centreIndex);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    wonderlandAudio.playNavClick();
                    snapToPortal(i);
                  }}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center cursor-pointer"
                  style={{ left: `${(p.x / STAGE_WIDTH) * 100}%` }}
                  title={fmt(UI.jumpTo[lang], { name: p.name[lang] })}
                  aria-label={fmt(UI.jumpTo[lang], { name: p.name[lang] })}
                >
                  <span
                    className="block rounded-full transition-all duration-150"
                    style={{
                      width: isActive ? 10 : 6,
                      height: isActive ? 10 : 6,
                      background: isActive
                        ? 'var(--ap-accent)'
                        : p.targetUrl
                        ? 'rgba(255,255,255,0.7)'
                        : 'rgba(255,255,255,0.3)',
                    }}
                  />
                </button>
              );
            })}
          </div>
          <div className="hidden sm:block ap-caption text-center">{UI.minimapHint[lang]}</div>
          {isPhone && <div className="ap-caption text-center">{UI.swipeHint[lang]}</div>}
        </div>
      </div>
    </div>
  );
};
