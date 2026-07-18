import type { Insight, InsightContext } from "../types";

export function buildBigMonth({
  items,
  year,
}: InsightContext): Insight[] {
  const counts = Array(12).fill(0);

  items.forEach((item) => {
    if (!item.completed || !item.completed_at) return;

    const date = new Date(item.completed_at);

    if (date.getFullYear() !== year) return;

    counts[date.getMonth()]++;
  });

  const max = Math.max(...counts);

  if (max < 3) return [];

  const monthIndex = counts.indexOf(max);

  const month = new Intl.DateTimeFormat("en", {
    month: "long",
  }).format(new Date(year, monthIndex, 1));

  return [
    {
      id: `big-month-${month}`,
      type: "big_month",
      score: 45,
      text: `${month} was your biggest month with ${max} completed memories.`,
    },
  ];
}