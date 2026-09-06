"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// A small dot that snaps to the pointer instantly, plus a larger ring that
// trails behind with easing and grows over links/buttons and text — only on
// desktop with a real pointer (mouse/trackpad); mobile/tablet keep the
// native cursor. Matches the site's `lg:` (1024px) desktop breakpoint.
const DESKTOP_POINTER_QUERY = "(pointer: fine) and (min-width: 1024px)";

function subscribe(callback: () => void) {
  const mql = window.matchMedia(DESKTOP_POINTER_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getSnapshot(): boolean {
  return window.matchMedia(DESKTOP_POINTER_QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const isDesktop = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (!isDesktop) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;

    function setTransform(el: HTMLDivElement | null, x: number, y: number) {
      if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }

    function handleMove(e: MouseEvent) {
      targetX = e.clientX;
      targetY = e.clientY;
      setTransform(dotRef.current, targetX, targetY);
      setIsVisible(true);
    }

    const HOVER_SELECTOR =
      "a, button, [data-cursor-hover], p, h1, h2, h3, h4, h5, h6, li, blockquote, span";

    function isInteractive(target: EventTarget | null): boolean {
      return target instanceof Element && target.closest(HOVER_SELECTOR) !== null;
    }

    function handleOver(e: MouseEvent) {
      if (isInteractive(e.target)) setIsHovering(true);
    }
    function handleOut(e: MouseEvent) {
      if (isInteractive(e.target)) setIsHovering(false);
    }
    function handleLeave() {
      setIsVisible(false);
    }

    let rafId: number;
    function tick() {
      ringX += (targetX - ringX) * 0.15;
      ringY += (targetY - ringY) * 0.15;
      setTransform(ringRef.current, ringX, ringY);
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    window.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseover", handleOver);
    document.addEventListener("mouseout", handleOut);
    document.documentElement.addEventListener("mouseleave", handleLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseover", handleOver);
      document.removeEventListener("mouseout", handleOut);
      document.documentElement.removeEventListener("mouseleave", handleLeave);
    };
  }, [isDesktop]);

  if (!isDesktop) return null;

  return (
    <>
      <div
        ref={dotRef}
        style={{ position: "fixed", top: 0, left: 0, zIndex: 999999 }}
        className={`pointer-events-none h-1.5 w-1.5 rounded-full bg-accent transition-opacity duration-200 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        ref={ringRef}
        style={{ position: "fixed", top: 0, left: 0, zIndex: 999999 }}
        className={`pointer-events-none rounded-full border border-accent transition-[width,height,background-color,opacity] duration-200 ease-out ${
          isVisible ? "opacity-100" : "opacity-0"
        } ${isHovering ? "h-14 w-14 bg-accent/10" : "h-8 w-8 bg-transparent"}`}
      />
    </>
  );
}
