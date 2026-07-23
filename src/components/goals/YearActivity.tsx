import { useMemo, useState } from "react";
import type { Item, List } from "@/lib/goals/queries";
import { getYearInsights } from "@/lib/goals/insights";
import { getYearTips } from "@/lib/goals/tips/engine";
import { getMonthSummary } from "@/lib/goals/chapters/summary";

const CATEGORY_COLORS: Record<string, string> = {
  books: "#60A5FA",
  cinema: "#F87171",
  music: "#A78BFA",
  tv_series: "#F472B6",
  travel: "#34D399",
  gastronomy: "#FB923C",
  fitness: "#4ADE80",
  arts_culture: "#818CF8",
  creative_projects: "#22D3EE",
  personal_goals: "#FACC15",
  tv: "#F472B6",
series: "#F472B6",
};

const CATEGORY_NAMES: Record<string, string> = {
  books: "Books",
  cinema: "Cinema",
  music: "Music",
  tv_series: "TV Series",
  travel: "Travel",
  gastronomy: "Gastronomy",
  fitness: "Fitness",
  arts_culture: "Arts & Culture",
  creative_projects: "Creative Projects",
  personal_goals: "Personal Goals",
};

export function YearActivity({
  items,
  lists,
  year,
}: {
  items: Item[];
  lists: List[];
  year: number;
}) {
  const months = useMemo(() => {
    const counts = Array(12).fill(0);

   const categories = Array.from({ length: 12 }, () => new Set<string>()); 

    items.forEach((item) => {
      if (!item.completed || !item.completed_at) return;

      const date = new Date(item.completed_at);

      if (date.getFullYear() !== year) return;

      counts[date.getMonth()]++;

      const list = lists.find((l) => l.id === item.list_id);

if (list) {
  categories[date.getMonth()].add(list.category_key);
}
    });

    const max = Math.max(...counts, 1);

    return counts.map((count, index) => {
  const monthCategoryCounts: Record<string, number> = {};

  items.forEach((item) => {
    if (!item.completed || !item.completed_at) return;

    const date = new Date(item.completed_at);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== index
    ) return;

    const list = lists.find((l) => l.id === item.list_id);

    if (!list) return;

    monthCategoryCounts[list.category_key] =
      (monthCategoryCounts[list.category_key] ?? 0) + 1;
  });

  const mainCategory = Object.entries(monthCategoryCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0];

  return {
    month: new Intl.DateTimeFormat("en", {
      month: "long",
    }).format(new Date(year, index, 1)),
    count,
    width: (count / max) * 100,
    categories: [...categories[index]],
    colors: [...categories[index]].map(
  (cat) => CATEGORY_COLORS[cat] ?? "#ffffff"
),
  };
});
  }, [items, year]);

const activeMonths = months.filter((month) => month.count > 0);

const insights = getYearInsights({
  items,
  lists,
  year,
});

const tips = getYearTips({
  items,
  lists,
  year,
});

const [expandedMonths, setExpandedMonths] = useState<Record<number, boolean>>({});

  return (
    <section className="mt-8">
      <h2 className="text-[13px] uppercase tracking-[0.14em] text-white/45">
        Year Activity
      </h2>

      <div className="mt-4 space-y-3">
  {months.map((month) => (
    <div
      key={month.month}
      className="flex items-center gap-3"
    >
      <div className="w-8 text-[13px] text-white/60">
        {month.month}
      </div>

      <div className="flex-1">
        {month.count > 0 && (
          <div
            className="flex items-center gap-2"
            style={{
              width: `${month.width}%`,
            }}
          >
            <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: "100%",
                  background:
  month.colors.length > 0
    ? `linear-gradient(90deg, ${month.colors.join(", ")})`
    : "rgba(255,255,255,.7)",
                }}
              />
            </div>

            <span className="text-[13px] tabular-nums text-white/70">
              {month.count}
            </span>
          </div>
        )}
      </div>
    </div>
  ))}
      </div>

<div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
  <p className="text-[11px] uppercase tracking-[0.14em] text-white/45">
    Featured Moments
  </p>

  <div className="mt-3 space-y-3">
    {insights.map((insight) => (
      <p
        key={insight.id}
        className="text-[15px] leading-7 text-white/80"
      >
        • {insight.text}
      </p>
    ))}
  </div>
</div>

<div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
  <p className="text-[11px] uppercase tracking-[0.14em] text-white/45">
    Keep Going
  </p>

  <div className="mt-3 space-y-3">
    {tips.map((tip) => (
      <p
        key={tip.id}
        className="text-[15px] leading-7 text-white/80"
      >
        → {tip.text}
      </p>
    ))}
  </div>
</div>

<div className="mt-10">
  <p className="text-[11px] uppercase tracking-[0.14em] text-white/45">
    Chapters
  </p>
</div>
<div className="mt-4 space-y-4">
  {[...activeMonths].reverse().map((month) => {
    const monthIndex = new Date(
  `${month.month} 1, ${year}`,
).getMonth();

const summary = getMonthSummary(
  items,
  lists,
  year,
  monthIndex,
);

const monthItems = items.filter((item) => {
  if (!item.completed || !item.completed_at) return false;

  const date = new Date(item.completed_at);

  return (
    date.getFullYear() === year &&
    date.getMonth() === monthIndex
  );
});

const previewItems = (() => {
  const selected: typeof monthItems = [];
  const usedCategories = new Set<string>();

  // Primera pasada: uno por categoría
  for (const item of monthItems) {
    const list = lists.find((l) => l.id === item.list_id);
    const category = list?.category_key ?? "";

    if (!usedCategories.has(category)) {
      usedCategories.add(category);
      selected.push(item);
    }

    if (selected.length === 6) break;
  }

  // Segunda pasada: rellenar hasta 6
  if (selected.length < 6) {
    for (const item of monthItems) {
      if (!selected.some((i) => i.id === item.id)) {
        selected.push(item);
      }

      if (selected.length === 6) break;
    }
  }

  return selected;
})();

  return (
    <div key={month.month}>
      <h3 className="font-display text-[22px] text-white">
        {month.month}
      </h3>

      <p className="mt-1 text-[15px] text-white/60">
        {month.count} {month.count === 1 ? "entry" : "entries"}
      </p>

      <p className="mt-3 text-[15px] leading-7 text-white/75">
  {summary}
</p>

<div className="mt-4 flex flex-wrap gap-2">
  {(expandedMonths[monthIndex]
  ? monthItems
  : previewItems
  ).map((item) => {
    const list = lists.find((l) => l.id === item.list_id);

    return (
      <span
        key={item.id}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[13px] text-white/85"
      >
        <span
          className="h-2 w-2 rounded-full"
          style={{
            backgroundColor:
              CATEGORY_COLORS[list?.category_key ?? "books"],
          }}
        />

        {item.title}

        {list?.title && (
          <span className="text-white/40">
            {" · "}
            {list.title}
          </span>
        )}
      </span>
    );
  })}
</div>

{monthItems.length > 6 && (
  <button
    onClick={() =>
      setExpandedMonths((prev) => ({
        ...prev,
        [monthIndex]: !prev[monthIndex],
      }))
    }
    className="mt-3 text-[13px] text-white/60 transition hover:text-white"
  >
    {expandedMonths[monthIndex]
      ? "Show less"
      : `Show all entries`}
  </button>
)}
    </div>
  );
})}
</div>
    </section>
  );
}