export type PaceStatus = "completed" | "ahead" | "on-track" | "behind" | "far-behind";

export function yearProgress(year: number, now = new Date()) {
  const start = new Date(year, 0, 1).getTime();
  const end = new Date(year + 1, 0, 1).getTime();
  const total = end - start;
  const elapsed = Math.min(Math.max(now.getTime() - start, 0), total);
  const dayMs = 86_400_000;
  const daysInYear = Math.round(total / dayMs);
  const daysElapsed = Math.floor(elapsed / dayMs);
  const daysRemaining = Math.max(daysInYear - daysElapsed, 0);
  return { fraction: elapsed / total, daysInYear, daysElapsed, daysRemaining };
}

export function paceStatus(
  completed: number,
  target: number,
  yf: number,
): PaceStatus {
  if (target === 0) return "on-track";

  if (completed >= target) return "completed";

  const expected = target * yf;
  const diff = completed - expected;
  const tol = Math.max(1, target * 0.03);

  if (diff >= tol) return "ahead";
  if (diff >= -tol) return "on-track";

  const behindPct = (expected - completed) / target;

  if (behindPct > 0.12) return "far-behind";

  return "behind";
}

export function statusLabel(s: PaceStatus): string {
  return s === "completed"
    ? "Completed"
    : s === "ahead"
      ? "Ahead of schedule"
      : s === "on-track"
        ? "On track"
        : s === "behind"
          ? "Slightly behind"
          : "Far behind";
}

export function statusColor(s: PaceStatus): string {
  return s === "ahead"
    ? "var(--accent-green)"
    : s === "on-track"
      ? "var(--foreground)"
      : s === "behind"
        ? "var(--accent-orange)"
        : "var(--accent-red)";
}

export function projected(completed: number, yf: number, target: number) {
  if (yf < 0.02) return completed;
  return Math.min(Math.round(completed / yf), target);
}

export function perMonthNeeded(remaining: number, daysRemaining: number) {
  const months = Math.max(daysRemaining / 30, 0.0001);
  return remaining / months;
}
