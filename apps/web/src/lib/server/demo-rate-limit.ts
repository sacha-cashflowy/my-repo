const WINDOW_MS = 15 * 60 * 1000;
const MAX_DEMO_REQUESTS = 10;

const demoRateBucket = new Map<string, { count: number; resetAt: number }>();

export function consumeDemoAttempt(identifier: string) {
  const now = Date.now();
  const current = demoRateBucket.get(identifier);

  if (!current || current.resetAt < now) {
    demoRateBucket.set(identifier, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_DEMO_REQUESTS - 1 };
  }

  if (current.count >= MAX_DEMO_REQUESTS) {
    return { allowed: false, remaining: 0 };
  }

  current.count += 1;
  demoRateBucket.set(identifier, current);
  return { allowed: true, remaining: MAX_DEMO_REQUESTS - current.count };
}
