import type { Insight, InsightContext } from "../types";

const MILESTONES = [10, 25, 50, 100];

export function buildCategoryMilestones({
  items,
  lists,
}: InsightContext): Insight[] {
  const completedByCategory: Record<string, number> = {};

  items.forEach((item) => {
    if (!item.completed) return;

    const list = lists.find((l) => l.id === item.list_id);

    if (!list) return;

    completedByCategory[list.category_key] =
      (completedByCategory[list.category_key] ?? 0) + 1;
  });

  return Object.entries(completedByCategory)
    .map(([category, count]) => {
      const milestone = [...MILESTONES]
        .reverse()
        .find((n) => count >= n);

      if (!milestone) return null;

      return {
        id: `${category}-${milestone}`,
        type: "category_milestone",
        score: 80 + milestone,
        category,
        text: `You've completed ${milestone} ${category} memories.`,
      };
    })
    .filter(Boolean) as Insight[];
}