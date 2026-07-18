import type { Insight, InsightContext } from "../types";

export function buildComeback({
  items,
  year,
}: InsightContext): Insight[] {
  const months = new Set<number>();

  items.forEach((item) => {
    if (!item.completed || !item.completed_at) return;

    const date = new Date(item.completed_at);

    if (date.getFullYear() === year) {
      months.add(date.getMonth());
    }
  });

  if (months.size < 4) return [];

  return [
    {
      id: "comeback",
      type: "comeback",
      score: 50,
      text: "You kept coming back to your goals throughout the year.",
    },
  ];
}