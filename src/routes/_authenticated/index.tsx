import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/goals/AppShell";
import { Medal } from "@/components/goals/Medal";
import { ProgressBar } from "@/components/goals/ProgressBar";
import { fireCelebrate } from "@/components/goals/Celebrate";
import {
  buildCategoryViews,
  useAllItems,
  useLists,
  useProfile,
  useSeedYear,
  useUpdateProfile,
  useUserCategories,
  useAvailableYears,
} from "@/lib/goals/queries";
import { paceStatus, yearProgress } from "@/lib/goals/calc";
import { ChevronLeft, ChevronRight, Settings } from "lucide-react";
import {
  buildMonthlySummary,
  randomEmptyMonthMessage,
} from "@/lib/goals/summary";

export const Route = createFileRoute("/_authenticated/")({
  component: Dashboard,
});

function greetingName(p?: { username: string | null; display_name: string | null } | null) {
  return p?.display_name || p?.username || "there";
}

function paceInfo(completed: number, target: number, yf: number) {
  if (!target) return { label: "On track", tone: "on-track" as const, detail: "" };
  const status = paceStatus(completed, target, yf);
  const expected = target * yf;
  const behind = Math.max(0, Math.ceil(expected - completed));
  const label =
    status === "ahead"
      ? "Ahead of schedule"
      : status === "on-track"
        ? "On track"
        : status === "behind"
          ? "Slightly behind"
          : "Far behind";
  const detail =
    status === "behind" || status === "far-behind"
      ? `${behind} ${behind === 1 ? "task" : "tasks"} behind`
      : "";
  return { label, tone: status, detail };
}

function Dashboard() {
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const seedYear = useSeedYear();
  const year = profile?.active_year ?? new Date().getFullYear();
  const currentYear = new Date().getFullYear();
  const { data: availableYears = [] } = useAvailableYears();
  const [yearPickerOpen, setYearPickerOpen] = useState(false);

  const hour = new Date().getHours();

const greeting =
  hour < 14
    ? "Good morning"
    : hour < 20
      ? "Good afternoon"
      : "Good evening";
      
const { data: cats = [] } = useUserCategories(year);
const { data: lists = [] } = useLists(year);
const { data: items = [] } = useAllItems(year);

const views = useMemo(
  () => buildCategoryViews(cats, lists, items),
  [cats, lists, items]
);

const summary = buildMonthlySummary(
  year,
  lists,
  items,
  views
);
const emptyMessage = randomEmptyMonthMessage();

const yp = yearProgress(year);

const totalCompleted = views.reduce(
  (sum, v) => sum + v.completed,
  0
);

const totalTarget = views.reduce(
  (sum, v) => sum + v.target,
  0
);
  const totals = useMemo(() => {
    const target = views.reduce((n, v) => n + v.target, 0);
    const completed = views.reduce((n, v) => n + Math.min(v.completed, v.target), 0);
    return { target, completed, remaining: Math.max(target - completed, 0) };
  }, [views]);

  const overallPercent = totals.target ? (totals.completed / totals.target) * 100 : 0;
  const yearProgressPercent = yearProgress(year).fraction * 100;

let paceMessage = "";

if (overallPercent >= 100) {
  paceMessage = "You did it. You completed all your goals.";
} else if (overallPercent === 0) {
  paceMessage = "Start collecting the moments that will define your year.";
} else if (overallPercent < yearProgressPercent - 10) {
  paceMessage = "You’re a little behind, but there’s still time to catch up.";
} else if (overallPercent > yearProgressPercent + 10) {
  paceMessage = "You’re ahead of schedule. Keep going.";
} else {
  paceMessage = "You’re on track. Keep going.";
}
  const overallStatus = paceStatus(totals.completed, totals.target, yp.fraction);
  const pace = paceInfo(totals.completed, totals.target, yp.fraction);

  // Celebrations
  const yearPickerRef = useRef<HTMLDivElement>(null);
  const prevOverallRef = useRef<number | null>(null);
  const prevPerCatRef = useRef<Record<string, number>>({});
  useEffect(() => {
    if (prevOverallRef.current !== null && prevOverallRef.current < 100 && overallPercent >= 100) {
      fireCelebrate({ intensity: "year" });
    }
    prevOverallRef.current = overallPercent;
    const next: Record<string, number> = {};
    for (const v of views) {
      const p = v.target ? (v.completed / v.target) * 100 : 0;
      const prev = prevPerCatRef.current[v.key];
      if (prev !== undefined && prev < 100 && p >= 100) {
        fireCelebrate({ intensity: "category" });
      }
      next[v.key] = p;
    }
    prevPerCatRef.current = next;
  }, [overallPercent, views]);

  const name = greetingName(profile);

  useEffect(() => {
  function handleClickOutside(event: MouseEvent) {
    if (
      yearPickerOpen &&
      yearPickerRef.current &&
      !yearPickerRef.current.contains(event.target as Node)
    ) {
      setYearPickerOpen(false);
    }
  }

  document.addEventListener("click", handleClickOutside);

  return () => {
    document.removeEventListener("click", handleClickOutside);
  };
}, [yearPickerOpen]);

  return (
    <AppShell>
     {/* Greeting */}
<header className="animate-fade-up pt-2">
  <p className="text-[16px] font-medium leading-7 text-white/90">
    Hey, {name}.
  </p>

  <p className="mt-1 text-[16px] leading-7 text-white/70">
    Welcome to your{" "}
    <button
  onClick={(e) => {
  e.stopPropagation();
  setYearPickerOpen((v) => !v);
}}
  className="font-medium text-white underline decoration-white/30 underline-offset-4 transition hover:text-white"
>
  {year}
</button>{" "}
    dashboard.
  </p>
</header>

{yearPickerOpen && (
  <div 
  ref={yearPickerRef}
  className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xl">
    <p className="mb-3 text-[10px] uppercase tracking-[0.16em] text-white/45">
      Select year
    </p>

    <div className="flex flex-wrap gap-2">
      {[
  ...new Set([
    ...availableYears,
    currentYear,
    currentYear + 1,
  ]),
]
        .sort((a, b) => a - b)
        .map((y) => (
          <button
            key={y}
            onClick={async () => {
              if (y > currentYear + 1) return;
  const exists = availableYears.includes(y);

  if (!exists) {
    const previousYearCats = cats.map((c) => ({
      key: c.category_key,
      enabled: c.enabled,
      target: c.target,
    }));

    await seedYear.mutateAsync({
      year: y,
      selections: previousYearCats,
    });
  }

  updateProfile.mutate({
    active_year: y,
  });

  setYearPickerOpen(false);
}}
            className={`w-16 rounded-lg py-2 text-[13px] font-medium transition ${
  y === year
    ? "bg-white/15 text-white border border-white/20"
    : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
}`}
          >
            {y}
          </button>
        ))}
    </div>
  </div>
)}

      {/* Compact annual progress card */}
      <section className="animate-fade-up mt-4">
        <div className="px-1 py-2">
          <div className="flex items-start justify-between gap-4">
<div className="min-w-0">
  <div className="font-display text-[60px] leading-none tracking-tight tabular-nums text-white">
    {Math.round(overallPercent)}
    <span className="text-[20px] text-white/70">%</span>
  </div>

  <p className="mt-2 text-[14px] text-white/80">
    Progress · {totalCompleted} / {totalTarget}
  </p>
  <p className="mt-1 text-[13px] text-white/60">
  {paceMessage}
</p>
</div>

            
          </div>

         <div className="mt-3">
  <ProgressBar percent={overallPercent} status={overallStatus} height={8} />
</div>

<div className="mt-4">
  <p className="mb-2 text-[14px] text-white/80">
  Year · {Math.round(yp.fraction * 100)}%
</p>

 <ProgressBar
  percent={yp.fraction * 100}
  status="on-track"
  height={8}
/>
</div>
        </div>
      </section>
      <section className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
  <div className="flex items-start justify-between">
  <h2 className="font-display text-[20px] text-white">
    {summary.monthName} Summary
  </h2>

  <div className="text-right">
    <div className="font-display text-[40px] leading-none text-white">
      {summary.completed}
    </div>

    <div className="mt-1 text-[11px] uppercase tracking-[0.14em] text-white/45">
      Entries
    </div>
  </div>
</div>
  {summary.completed === 0 ? (
  <div className="mt-6">
    <p className="text-[14px] text-white/90">
      Nothing here yet.
    </p>

    <p className="mt-2 text-[14px] leading-6 text-white/60">
      {emptyMessage}
    </p>
  </div>
) : (
  <div className="mt-5 space-y-2">
    {summary.categories.slice(0, 3).map((cat) => (
        <div
  key={cat.key}
  className="flex items-center justify-between"
>
  <div className="flex items-center">
  <span className="text-[14px] text-white/85">
    {cat.title}
  </span>
</div>

  <span className="rounded-full bg-white/8 px-2.5 py-1 text-[12px] font-medium tabular-nums text-white">
    {cat.completed}
  </span>
</div>
      ))}
    </div>
  )}
  <Link
  to="/journey"
  className="mt-5 flex items-center justify-center text-[13px] text-white/60 transition hover:text-white"
>
  View journey →
</Link>
</section>

      {/* Category grid — no container */}
      {views.length > 0 && (
        <section className="animate-fade-up mt-6 grid grid-cols-4 gap-x-2 gap-y-5 md:grid-cols-5">
          {views.map((v) => {
            const p = v.target ? (v.completed / v.target) * 100 : 0;
            const complete = p >= 100;
            return (
  <Link
    key={v.key}
    to="/category/$key"
    params={{ key: v.key }}
    className="group flex flex-col items-center gap-0 rounded-2xl px-1 py-0.5 transition active:scale-[0.97]"
  >
    <Medal src={v.medal} alt={v.title} size={58} active={complete} />

<div className="text-[13px] tabular-nums text-white/70">
  {v.completed} / {v.target}
</div>

<div className="line-clamp-2 text-center text-[14px] leading-tight text-white">
  {v.title}
</div>
  </Link>
);
          })}
        </section>
      )}

      {views.length === 0 && (
  <section className="mt-14 text-center text-sm text-white/75">
    <p>No categories yet.</p>

    <Link
      to="/onboarding"
      className="mt-5 inline-flex rounded-2xl bg-white/20 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/30"
    >
      Start your journey
    </Link>
  </section>
)}
    </AppShell>
  );
}

function Stat({
  label,
  value,
  detail,
  small,
  tone = "default",
}: {
  label: string;
  value: string | number;
  detail?: string;
  small?: boolean;
  tone?: "default" | "warn";
}) {
  const color =
    tone === "warn" ? "var(--accent-red)" : "var(--ink-1)";
  return (
    <div
  className="rounded-2xl border border-white/30 px-3.5 py-3"
  style={{
  background:
    "linear-gradient(180deg, rgba(255,255,255,.30), rgba(255,255,255,.14))",
  backdropFilter: "blur(28px) saturate(180%)",
  WebkitBackdropFilter: "blur(28px) saturate(180%)",
  border: "1px solid rgba(255,255,255,.35)",
  boxShadow:
    "inset 0 1px 1px rgba(255,255,255,.55), 0 12px 35px rgba(15,23,42,.10)",
}}
>
      <div className="text-[10px] uppercase tracking-[0.14em] text-[color:var(--ink-4)]">
        {label}
      </div>
      <div
        className={`font-display mt-1 tabular-nums leading-tight ${small ? "text-[14px]" : "text-[22px]"}`}
        style={{ color }}
      >
        {value}
      </div>
      {detail ? (
        <div className="mt-0.5 truncate text-[11px] text-[color:var(--ink-3)]">{detail}</div>
      ) : null}
    </div>
  );
}
