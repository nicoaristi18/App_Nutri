// Rate limiting simple en memoria — para producción usar Upstash Redis
const requests = new Map<string, { count: number; resetAt: number }>()

export function checkRateLimit(
  userId: string,
  endpoint: string,
  maxRequests = 10,
  windowMs = 60 * 60 * 1000 // 1 hora
): { allowed: boolean; remaining: number } {
  const key = `${userId}:${endpoint}`
  const now = Date.now()
  const entry = requests.get(key)

  if (!entry || now > entry.resetAt) {
    requests.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: maxRequests - 1 }
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0 }
  }

  entry.count++
  return { allowed: true, remaining: maxRequests - entry.count }
}
