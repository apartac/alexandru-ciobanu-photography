/*
 * Shared by the server (src/app/(site)/page.tsx decides whether to render the
 * loader) and the client (src/components/intro/intro-loader.tsx writes it once
 * the loader has played). It lives in its own module rather than alongside the
 * component because that file is "use client": a server component importing a
 * value from a client module gets a client-reference proxy, not the string,
 * which silently made every visit look like a first visit.
 *
 * Session cookie by design — written with no Max-Age so it dies with the
 * browser, which is the "once per visit" window the intro is scoped to.
 */
export const INTRO_COOKIE = "ac_intro";
