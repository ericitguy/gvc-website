// Pure validation and rate-limiting helpers (no framework imports) so they can be unit-tested.

export function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}

/** Keep only known fields, coerce checkbox/number values and trim strings. */
export function clean(body: Record<string, unknown>, fields: { name: string; type: string }[]) {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    if (!(f.name in body)) continue;
    let v = body[f.name];
    if (f.type === 'checkbox') v = v ? 1 : 0;
    if (f.type === 'number') v = v === '' || v == null ? 0 : Number(v);
    if (typeof v === 'string') v = v.trim();
    out[f.name] = v ?? '';
  }
  return out;
}

export interface ValidatableField {
  name: string;
  label: string;
  type: string;
  options?: string[];
  required?: boolean;
}

/**
 * Validate and normalise values cleaned for a resource definition.
 * Enforces select options, required fields, numbers, image paths (local only),
 * email format and safe URL schemes. Mutates and returns `data`.
 */
export function validateResourceData(
  fields: ValidatableField[],
  data: Record<string, unknown>,
  partial = false
): { data: Record<string, unknown>; error?: string } {
  for (const f of fields) {
    const has = f.name in data;
    if (!has) {
      if (!partial && f.required) return { data, error: `${f.label} is required.` };
      continue;
    }
    let v = data[f.name];
    if (typeof v === 'string') {
      v = v.trim().slice(0, 100000);
      data[f.name] = v;
    }
    if (f.type === 'number') {
      const n = Number(v);
      if (!Number.isFinite(n)) return { data, error: `${f.label} must be a number.` };
      data[f.name] = n;
    }
    if (f.type === 'select' && f.options && !f.options.includes(String(v))) {
      return { data, error: `${f.label}: choose one of the listed options.` };
    }
    if (f.type === 'email' && v && !isEmail(String(v))) return { data, error: `${f.label}: enter a valid email address.` };
    if (f.type === 'image' && v && !/^\/(assets|uploads)\/[^\s"'<>]+$/.test(String(v))) {
      return { data, error: `${f.label}: choose an image from the Media Library.` };
    }
    if (f.required && !partial && (v === '' || v === null || v === undefined)) return { data, error: `${f.label} is required.` };
    if (f.name === 'website' && v && !/^https?:\/\/[^\s]+$/i.test(String(v))) return { data, error: `${f.label}: enter a full URL starting with https://` };
    if (f.name === 'file_url' && v && !/^(\/|https?:\/\/)/i.test(String(v))) return { data, error: `${f.label}: enter a path starting with / or a full https:// URL.` };
  }
  return { data };
}

// Basic in-memory rate limiting (per process).
const hits = new Map<string, { c: number; reset: number }>();
export function rateLimit(key: string, limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now > h.reset) {
    hits.set(key, { c: 1, reset: now + windowMs });
    return true;
  }
  h.c += 1;
  return h.c <= limit;
}
