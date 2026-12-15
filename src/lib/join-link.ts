/** Join codes are 8 characters from an unambiguous alphabet (see actions/class.ts). */
const CODE_RE = /^[A-Z0-9]{4,16}$/;

export function joinPath(joinCode: string): string {
  return `/join/${encodeURIComponent(joinCode)}`;
}

/**
 * Accepts a bare join code or a pasted join link (".../join/ABCD2345") and
 * returns the normalized code, or null if it doesn't look like one.
 */
export function parseJoinCode(raw: string): string | null {
  let s = raw.trim();
  if (!s) return null;
  const m = s.match(/\/join\/([^/?#\s]+)/i);
  if (m) s = decodeURIComponent(m[1]!);
  s = s.trim().toUpperCase();
  return CODE_RE.test(s) ? s : null;
}

/**
 * A post-sign-in destination is only honoured if it is a same-site path.
 * Rejects absolute and protocol-relative URLs ("//evil.com", "/\\evil.com").
 */
export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  if (raw.length > 200) return null;
  return raw;
}

export const CAS_NEXT_COOKIE = "cas_next";
