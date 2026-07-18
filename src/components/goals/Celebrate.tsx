import { useEffect, useState } from "react";

// Subtle premium celebration: soft blue burst + shimmer.
// Mounted globally; listens to window "celebrate" events.
export type CelebrateDetail = { intensity?: "list" | "category" | "year" };

export function fireCelebrate(detail: CelebrateDetail = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("celebrate", { detail }));
}

export function CelebrateHost() {
  const [pulse, setPulse] = useState<{ id: number; intensity: string } | null>(null);
  useEffect(() => {
    let id = 0;
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<CelebrateDetail>).detail || {};
      id += 1;
      setPulse({ id, intensity: detail.intensity ?? "list" });
      window.setTimeout(() => setPulse((p) => (p && p.id === id ? null : p)), 1200);
    };
    window.addEventListener("celebrate", handler as EventListener);
    return () => window.removeEventListener("celebrate", handler as EventListener);
  }, []);

  if (!pulse) return null;
  const scale = pulse.intensity === "year" ? 1.6 : pulse.intensity === "category" ? 1.25 : 1;
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center">
      <div
        className="animate-celebrate rounded-full"
        style={{
          width: `${340 * scale}px`,
          height: `${340 * scale}px`,
          background:
            "radial-gradient(circle, color-mix(in oklch, var(--accent-blue) 55%, transparent) 0%, transparent 60%)",
          filter: "blur(6px)",
        }}
      />
    </div>
  );
}
