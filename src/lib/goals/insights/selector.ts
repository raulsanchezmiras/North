import type { Insight } from "./types";

const LIMITS: Record<string, number> = {
  list_completed: 1,
  recent: 2,
  milestone: 1,
  streak: 1,
  pace: 1,
  tip: 1,
  big_month: 1,
seasonal: 1,
first: 1,
comeback: 1,
travel: 1,
collection: 1,
achievement: 1,
  category_milestone: 1,
};

export function selectHighlights(
  insights: Insight[],
): Insight[] {
  const selected: Insight[] = [];

  const used: Record<string, number> = {};

  const usedCategories: Record<string, number> = {};

  insights.sort((a, b) => b.score - a.score);
  
  for (const insight of insights) {
    const limit = LIMITS[insight.type];

if (
  limit &&
  (used[insight.type] ?? 0) >= limit
) {
  continue;
}

used[insight.type] =
  (used[insight.type] ?? 0) + 1;

  if (
  insight.category &&
  (usedCategories[insight.category] ?? 0) >= 1
) {
  continue;
}

if (insight.category) {
  usedCategories[insight.category] =
    (usedCategories[insight.category] ?? 0) + 1;
}

    selected.push(insight);

    if (selected.length === 3) break;
  }

  return selected;
}