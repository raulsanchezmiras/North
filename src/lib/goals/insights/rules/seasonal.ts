import type { Insight, InsightContext } from "../types";

const SEASONS = [
  {
    name: "winter",
    months: [11, 0, 1],
  },
  {
    name: "spring",
    months: [2, 3, 4],
  },
  {
    name: "summer",
    months: [5, 6, 7],
  },
  {
    name: "autumn",
    months: [8, 9, 10],
  },
];

export function buildSeasonal({
  items,
  year,
}: InsightContext): Insight[] {
  const counts = SEASONS.map((season) => {
    const total = items.filter((item) => {
      if (!item.completed || !item.completed_at) return false;

      const date = new Date(item.completed_at);

      return (
        date.getFullYear() === year &&
        season.months.includes(date.getMonth())
      );
    }).length;

    return {
      ...season,
      total,
    };
  });

  const biggest = counts.sort(
    (a, b) => b.total - a.total,
  )[0];

  if (!biggest || biggest.total < 3) return [];

  return [
    {
      id: `season-${biggest.name}`,
      type: "seasonal",
      score: 40,
      text: `${biggest.name[0].toUpperCase()}${biggest.name.slice(1)} was your most active season with ${biggest.total} memories.`,
    },
  ];
}