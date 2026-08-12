/**
 * Lightweight client-side security helpers.
 *
 * These are defense-in-depth measures; the real security boundary lives on
 * the server (Supabase Auth, RLS, SQL injection protection via the Supabase
 * client, and HTTPS in transit).
 */

const SCRIPT_TAG_RE = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script\s*>/gi
const HTML_TAG_RE = /<\/?[a-z][^>]*>/gi
const ON_EVENT_RE = /\s(on\w+\s*=)/gi

/** Remove script tags, inline event handlers, and most HTML tags from user input. */
export function sanitizeInput(input: string): string {
  return input
    .replace(SCRIPT_TAG_RE, '')
    .replace(ON_EVENT_RE, ' data-blocked-$1=')
    .replace(HTML_TAG_RE, '')
    .trim()
}

/** Rate-limiting helper for client-side actions such as login attempts. */
export interface RateLimiter {
  canProceed: () => boolean
  attemptsRemaining: () => number
  waitSeconds: () => number
  reset: () => void
}

export function createRateLimiter(maxAttempts: number, windowSeconds: number): RateLimiter {
  const key = `rate-limit-${maxAttempts}-${windowSeconds}`

  const getAttempts = (): number[] => {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) return []
      const parsed = JSON.parse(raw) as number[]
      const now = Date.now()
      return parsed.filter((ts) => now - ts < windowSeconds * 1000)
    } catch {
      return []
    }
  }

  const saveAttempts = (attempts: number[]) => {
    try {
      localStorage.setItem(key, JSON.stringify(attempts))
    } catch {
      // ignore storage errors
    }
  }

  return {
    canProceed: () => {
      const attempts = getAttempts()
      return attempts.length < maxAttempts
    },
    attemptsRemaining: () => {
      const attempts = getAttempts()
      return Math.max(0, maxAttempts - attempts.length)
    },
    waitSeconds: () => {
      const attempts = getAttempts()
      if (attempts.length === 0) return 0
      const oldest = Math.min(...attempts)
      return Math.max(0, Math.ceil((oldest + windowSeconds * 1000 - Date.now()) / 1000))
    },
    reset: () => {
      saveAttempts([])
    },
  }
}

/** Validate that an image URL is safe to use as an img src. Blocks javascript: and data: schemes. */
export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim()
  if (!trimmed) return false
  const lower = trimmed.toLowerCase()
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return false
  }
  return true
}

/** Log security-relevant client events to the console for monitoring. */
export function logSecurityEvent(event: string, detail?: Record<string, unknown>) {
  const payload = {
    type: 'security',
    event,
    timestamp: new Date().toISOString(),
    ...detail,
  }
  // In production this could be sent to a logging endpoint.
  console.warn('[security]', JSON.stringify(payload))
}
