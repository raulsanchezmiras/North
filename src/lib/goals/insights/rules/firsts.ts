import type { Insight, InsightContext } from "../types";

export function buildFirsts({
  items,
  lists,
  year,
}: InsightContext): Insight[] {
  const first = items
    .filter(
      (item) =>
        item.completed &&
        item.completed_at &&
        new Date(item.completed_at).getFullYear() === year,
    )
    .sort(
      (a, b) =>
        new Date(a.completed_at!).getTime() -
        new Date(b.completed_at!).getTime(),
    )[0];

  if (!first) return [];

  const list = lists.find((l) => l.id === first.list_id);

  if (!list) return [];

  return [
    {
      id: "first-memory",
      type: "first",
      score: 82,
      category: list.category_key,
      text: `Your started the year with ${first.title}.`,
    },
  ];
}