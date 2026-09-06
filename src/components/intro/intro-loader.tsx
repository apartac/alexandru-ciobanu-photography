"use client";

import { useEffect, useRef, useState } from "react";

import { INTRO_COOKIE } from "./intro-cookie";

/*
 * First-visit intro loader — a faithful port of the approved
 * "Camera Intro Loader" design canvas. The mark is the site's own favicon
 * (src/app/icon.svg): a camera iris that scales in, shuts, fires a flash,
 * then opens onto the page.
 *
 * The choreography is a product of overlapping eased segments (the mark's
 * scale alone multiplies four of them), which CSS keyframes can't express
 * without flattening the curves, so it stays rAF-driven like the design.
 * Following src/components/cursor/custom-cursor.tsx, the loop writes styles
 * straight to the DOM through refs instead of re-rendering 60x/second.
 *
 * Nothing about *covering* the page depends on this JavaScript. An overlay
 * that arrives late is worse than no overlay at all — it means the visitor
 * sees the page first and then has it yanked away — and in the App Router
 * there is no way to run a script before first paint: next/script's
 * "beforeInteractive" and even a raw inline <script> are both serialised
 * into Next's self.__next_s queue and only executed once the client runtime
 * loads (measured: still unarmed 4.5s into a throttled load). So the decision
 * is made on the server instead — src/app/(site)/page.tsx renders this only
 * when the session cookie is absent — and globals.css paints the overlay
 * opaque from the moment the markup is parsed. This component only ever
 * takes an already-covered screen and animates it away.
 */
const DURATION = 2.55;
/*
 * How far into the CSS fail-safe (globals.css) this component may still take
 * over. Past this the reveal has started or is about to, and re-covering a
 * page the visitor can already see is worse than simply not playing — so a
 * bundle that lands this late stands down and lets the fail-safe finish.
 */
const INTRO_ABANDON_MS = 1200;
const SPEED = 1;
const FULL_FLASH = true;
const MARK = "#b6aca0";
const LOADER_BG = "#0a0a0a";

const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const easeInCubic = (p: number) => p * p * p;
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOutBack = (p: number) => {
  const c = 1.7;
  return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
};

/** Value between t0..t1 mapped a..b with easing, clamped outside the segment. */
function seg(t: number, t0: number, t1: number, a: number, b: number, ease?: (p: number) => number) {
  if (t <= t0) return a;
  if (t >= t1) return b;
  const p = (t - t0) / (t1 - t0);
  return a + (b - a) * (ease ? ease(p) : p);
}

function frameAt(t: number) {
  const inScale = seg(t, 0, 0.42, 0.55, 1, easeOutBack);
  // A 13% punch on the flash, and a slight crouch just before it.
  const punchScale =
    t < 1.15 ? 1 : t < 1.24 ? seg(t, 1.15, 1.24, 1, 1.13, easeOutCubic) : seg(t, 1.24, 1.55, 1.13, 1, easeOutCubic);
  const anticip = t < 1.15 ? seg(t, 1.02, 1.15, 1, 0.94, easeInOut) : 1;
  const outScale = seg(t, 1.8, 2.15, 1, 1.08, easeOutCubic);

  const closeP = seg(t, 0.55, 1.05, 0, 1, easeInOut);
  const openP = seg(t, 1.3, 1.78, 0, 1, easeOutCubic);
  // The blades sweep as a group while a solid disc fades in behind them —
  // together they read as the aperture shutting, then reopening wider.
  const discScale = closeP - openP;

  return {
    overlayOpacity: seg(t, 2.05, 2.5, 1, 0, easeInOut),
    markOpacity: Math.min(seg(t, 0, 0.22, 0, 1, easeOutCubic), seg(t, 1.8, 2.15, 1, 0, easeInCubic)),
    markScale: inScale * punchScale * anticip * outScale,
    irisRot: -40 * closeP + 48 * openP,
    irisScale: 1 - 0.62 * closeP + 0.62 * openP,
    discScale,
    flashOpacity:
      t < 1.16 ? 0 : t < 1.23 ? seg(t, 1.16, 1.23, 0, 1) : seg(t, 1.23, 1.62, 1, 0, easeOutCubic),
    flashScale: seg(t, 1.16, 1.5, 0.25, FULL_FLASH ? 2.6 : 1.1, easeOutCubic),
  };
}

const START = frameAt(0);

export function IntroLoader() {
  const [done, setDone] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<SVGSVGElement>(null);
  const bladesRef = useRef<SVGGElement>(null);
  const discRef = useRef<SVGCircleElement>(null);
  const pupilRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    // Remember for the rest of the browser session so the server can skip
    // rendering the overlay altogether on the next load. No Max-Age makes it
    // a session cookie: it dies with the browser, which is exactly the
    // "once per visit" window we want.
    document.cookie = `${INTRO_COOKIE}=1; path=/; SameSite=Lax`;

    const overlay = overlayRef.current;
    if (!overlay) return;

    // How long the overlay has already been up, straight from the fail-safe's
    // own clock. On a slow connection this component can mount well after the
    // reveal has begun, and starting a 2.55s cover at that point would drag a
    // visible page back under. Leave the animation alone and let it finish.
    const failSafe = overlay.getAnimations()[0];
    const elapsed = typeof failSafe?.currentTime === "number" ? failSafe.currentTime : 0;
    if (elapsed > INTRO_ABANDON_MS) return;

    // Otherwise take over: clearing the animation stops the two fighting over
    // opacity, since a running CSS animation outranks the inline styles below.
    overlay.style.animation = "none";

    // Reduced motion is handled in CSS (the overlay is display:none there),
    // so there is nothing to animate and nothing to lock — but the cookie
    // above still needs setting so it doesn't render again next load.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Same save/restore as src/components/lightbox/lightbox.tsx.
    const body = document.body;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    let raf = 0;
    const t0 = performance.now();

    function paint(t: number) {
      const f = frameAt(t);
      if (overlay) {
        overlay.style.opacity = String(f.overlayOpacity);
        overlay.style.pointerEvents = f.overlayOpacity < 0.05 ? "none" : "auto";
      }
      if (flashRef.current) {
        flashRef.current.style.opacity = String(f.flashOpacity);
        flashRef.current.style.transform = `scale(${f.flashScale})`;
      }
      if (markRef.current) {
        markRef.current.style.opacity = String(f.markOpacity);
        markRef.current.style.transform = `scale(${f.markScale})`;
      }
      if (bladesRef.current) {
        bladesRef.current.style.transform = `rotate(${f.irisRot}deg) scale(${f.irisScale})`;
      }
      if (discRef.current) {
        discRef.current.style.opacity = String(0.95 * Math.max(0, f.discScale));
        discRef.current.style.transform = `scale(${Math.max(0.001, f.discScale)})`;
      }
      if (pupilRef.current) {
        pupilRef.current.style.opacity = f.discScale > 0.5 ? "0.25" : "1";
      }
    }

    function tick(now: number) {
      const t = ((now - t0) / 1000) * SPEED;
      if (t >= DURATION) {
        // Release here, not only in the cleanup below: setDone makes this
        // render null but does NOT unmount it, so with [] deps the cleanup
        // would not run and the lock would outlive the overlay, leaving the
        // page unscrollable. The cleanup stays for an actual unmount, e.g. a
        // soft navigation away mid-intro; restoring twice is harmless.
        body.style.overflow = previousOverflow;
        setDone(true);
        return;
      }
      paint(t);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      body.style.overflow = previousOverflow;
    };
  }, []);

  if (done) return null;

  return (
    <>
      {/* With scripting off nothing can ever dismiss the overlay, so don't
          show one at all — without this those visitors would sit through the
          CSS fail-safe's full reveal before seeing the page. */}
      <noscript>
        <style>{".intro-overlay{display:none!important}"}</style>
      </noscript>
      <div
        ref={overlayRef}
        className="intro-overlay"
        aria-hidden="true"
        style={{ background: LOADER_BG, opacity: START.overlayOpacity }}
      >
        <div
          ref={flashRef}
          className="intro-flash"
          style={{ opacity: START.flashOpacity, transform: `scale(${START.flashScale})` }}
        />
        <svg
          ref={markRef}
          viewBox="0 0 32 32"
          width={200}
          height={200}
          focusable="false"
          style={{ position: "relative", opacity: START.markOpacity, transform: `scale(${START.markScale})` }}
        >
          <circle cx="16" cy="16" r="16" fill={LOADER_BG} />
          <circle cx="16" cy="16" r="11" fill="none" stroke={MARK} strokeWidth="1.1" opacity="0.9" />
          <g
            ref={bladesRef}
            stroke={MARK}
            strokeWidth="1.3"
            strokeLinecap="round"
            style={{
              transformOrigin: "16px 16px",
              transform: `rotate(${START.irisRot}deg) scale(${START.irisScale})`,
            }}
          >
            <line x1="27" y1="16" x2="15.13" y2="20.92" />
            <line x1="21.5" y1="25.53" x2="11.30" y2="17.71" />
            <line x1="10.5" y1="25.53" x2="12.17" y2="12.79" />
            <line x1="5" y1="16" x2="16.87" y2="11.08" />
            <line x1="10.5" y1="6.47" x2="20.70" y2="14.29" />
            <line x1="21.5" y1="6.47" x2="19.83" y2="19.21" />
          </g>
          <circle
            ref={discRef}
            cx="16"
            cy="16"
            r="9.6"
            fill={MARK}
            style={{
              transformOrigin: "16px 16px",
              opacity: 0.95 * Math.max(0, START.discScale),
              transform: `scale(${Math.max(0.001, START.discScale)})`,
            }}
          />
          <circle
            ref={pupilRef}
            cx="16"
            cy="16"
            r="1.7"
            fill={MARK}
            style={{ opacity: START.discScale > 0.5 ? 0.25 : 1 }}
          />
        </svg>
      </div>
    </>
  );
}
