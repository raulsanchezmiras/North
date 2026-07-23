import type { Insight, InsightContext } from "../types";

export function buildBigAchievements({
  items,
  year,
}: InsightContext): Insight[] {
  const completed = items.filter(
    (item) =>
      item.completed &&
      item.completed_at &&
      new Date(item.completed_at).getFullYear() === year,
  );

  if (completed.length < 25) return [];

  return [
    {
      id: "big-achievement",
      type: "achievement",
      score: 75,
      text: `You've completed ${completed.length} memories this year so far.`,
    },
  ];
}