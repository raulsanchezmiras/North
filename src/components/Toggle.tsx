export function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className="relative h-6 w-11 shrink-0 rounded-full p-0.5 transition"
      style={{
        background: on
          ? "rgba(255,255,255,0.22)"
          : "rgba(255,255,255,0.12)",
      }}
      aria-pressed={on}
    >
      <div
        className="h-5 w-5 rounded-full bg-white shadow transition-transform"
        style={{
          transform: on ? "translateX(20px)" : "translateX(0)",
        }}
      />
    </button>
  );
}