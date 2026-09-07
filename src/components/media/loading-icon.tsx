// The aperture mark from src/app/icon.svg, redrawn with `currentColor` so it
// follows the surrounding theme instead of the favicon's fixed dark colors,
// spun continuously as a lightweight "still loading" indicator — reused for
// every image and video embed on the public site. No color of its own — the
// caller sets one via a `text-*` class on an ancestor (see LoadingImage's
// `placeholderClassName`), since a fixed color here couldn't be overridden
// for a context like the lightbox's near-black backdrop.
export function LoadingIcon() {
  return (
    <svg
      viewBox="0 0 32 32"
      width={36}
      height={36}
      focusable="false"
      aria-hidden="true"
      className="animate-spin"
    >
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.5" />
      <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
        <line x1="27" y1="16" x2="15.13" y2="20.92" />
        <line x1="21.5" y1="25.53" x2="11.30" y2="17.71" />
        <line x1="10.5" y1="25.53" x2="12.17" y2="12.79" />
        <line x1="5" y1="16" x2="16.87" y2="11.08" />
        <line x1="10.5" y1="6.47" x2="20.70" y2="14.29" />
        <line x1="21.5" y1="6.47" x2="19.83" y2="19.21" />
      </g>
      <circle cx="16" cy="16" r="1.7" fill="currentColor" />
    </svg>
  );
}
