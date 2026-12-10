const windows = new Map();

export function otpRateLimit({ limit, windowMs = 15 * 60 * 1000, scope = "otp" }) {
  return (req, res, next) => {
    const now = Date.now();
    const key = `${scope}:${req.ip || req.socket.remoteAddress || "unknown"}`;
    let bucket = windows.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      windows.set(key, bucket);
    }
    if (bucket.count >= limit) {
      res.set("Retry-After", String(Math.ceil((bucket.resetAt - now) / 1000)));
      return res.status(429).json({ message: "Too many requests. Please try again later." });
    }
    bucket.count += 1;
    if (windows.size > 5000) {
      for (const [address, entry] of windows) if (entry.resetAt <= now) windows.delete(address);
    }
    next();
  };
}
