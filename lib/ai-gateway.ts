// lib/ai-gateway.ts
const rateLimitMap = new Map<string, number>();
const cacheMap = new Map<string, { value: any, exp: number }>();

// 1. Rate Limiting System (In-Memory per instance)
export function checkRateLimit(ip: string, maxRequests = 20, windowMs = 60000): boolean {
  const now = Date.now();
  const userData = rateLimitMap.get(ip) || 0;
  
  if (userData >= maxRequests) {
    logStructured('rate_limit_exceeded', { ip, limit: maxRequests });
    return false;
  }
  
  rateLimitMap.set(ip, userData + 1);
  setTimeout(() => {
    const current = rateLimitMap.get(ip);
    if (current && current > 0) rateLimitMap.set(ip, current - 1);
  }, windowMs);
  
  return true;
}

// 2. Caching Layer
export function getFromCache(key: string) {
  const item = cacheMap.get(key);
  if (!item) return null;
  if (Date.now() > item.exp) {
    cacheMap.delete(key);
    return null;
  }
  return item.value;
}

export function setToCache(key: string, value: any, ttlMs = 300000) { // Default 5 mins
  cacheMap.set(key, { value, exp: Date.now() + ttlMs });
}

// 3. Structured Logging
export function logStructured(action: string, data: any, level: 'info'|'warn'|'error' = 'info') {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    service: 'ai-gateway',
    action,
    ...data
  };
  console.log(JSON.stringify(logEntry));
}
