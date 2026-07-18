import type { Insight, InsightContext } from "../types";

export function buildPace({
  items,
  year,
}: InsightContext): Insight[] {
  const completed = items.filter(
    (item) =>
      item.completed &&
      item.completed_at &&
      new Date(item.completed_at).getFullYear() === year,
  );

  const currentMonth = new Date().getMonth() + 1;
  const target = currentMonth * 2;

  if (completed.length < target) {
    return [];
  }

  return [
    {
      id: "pace-good",
      type: "pace",
      score: 60,
      text: "You're keeping a great pace this year.",
    },
  ];
}