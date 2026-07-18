import type { PaceStatus } from "@/lib/goals/calc";

export function ProgressBar({
  percent,
  status = "on-track",
  height = 6,
  showLabel = false,
  className = "",
}: {
  percent: number;
  status?: PaceStatus;
  height?: number;
  showLabel?: boolean;
  className?: string;
}) {
  const p = Math.max(0, Math.min(100, percent));

  const fill =
  status === "far-behind"
    ? "linear-gradient(90deg, rgba(255,120,120,.9), rgba(255,170,170,.9))"
    : "linear-gradient(90deg, rgba(255,255,255,.70), rgba(255,255,255,.95))";

  return (
    <div
      className={`relative w-full overflow-hidden rounded-full ${className}`}
      style={{
        height,
        background: "rgba(255,255,255,.16)",
      }}
    >
      <div
        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ease-out"
        style={{
          width: `${p}%`,
          background: fill,
        }}
      />
    </div>
  );
}