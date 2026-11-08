// Remembers which page started Google sign-in, so a cancelled consent screen
// can send the user back there.
export const AUTH_ORIGIN_COOKIE = "ck_auth_origin";

const ALLOWED_PATHS = ["/masuk", "/daftar"];
const DEFAULT_PATH = "/masuk";
const BASE = "http://local";

export function rememberAuthOrigin(): void {
  const value = encodeURIComponent(window.location.pathname + window.location.search);
  document.cookie = `${AUTH_ORIGIN_COOKIE}=${value}; path=/; max-age=600; SameSite=Lax`;
}

/** The cookie is client-controlled, so only known local pages are accepted. */
export function resolveAuthOrigin(value: string | undefined): string {
  if (!value) return DEFAULT_PATH;

  try {
    const url = new URL(value, BASE);
    if (url.origin !== BASE || !ALLOWED_PATHS.includes(url.pathname)) {
      return DEFAULT_PATH;
    }
    url.searchParams.delete("error");
    return url.pathname + url.search;
  } catch {
    return DEFAULT_PATH;
  }
}
