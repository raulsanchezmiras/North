import type { Insight, InsightContext } from "../types";

export function buildTravel({
  items,
  lists,
}: InsightContext): Insight[] {
  const travels = items.filter((item) => {
    const list = lists.find((l) => l.id === item.list_id);

    return (
      item.completed &&
      list?.category_key === "travel"
    );
  });

  if (travels.length === 0) return [];

  const latest = travels.sort(
    (a, b) =>
      new Date(b.completed_at!).getTime() -
      new Date(a.completed_at!).getTime(),
  )[0];

  return [
    {
      id: `travel-${latest.id}`,
      type: "travel",
      score: 88,
      category: "travel",
      text: `You recently travelled to ${latest.title}.`,
    },
  ];
}