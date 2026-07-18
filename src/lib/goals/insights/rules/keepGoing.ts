import type { Insight, InsightContext } from "../types";

export function buildKeepGoing({
  items,
  lists,
}: InsightContext): Insight[] {
  const tips: Insight[] = [];

  for (const list of lists) {
    const listItems = items.filter(
      (item) => item.list_id === list.id,
    );

    const completed = listItems.filter(
      (item) => item.completed,
    ).length;

    if (
      list.target > 0 &&
      completed / list.target < 0.5 &&
      completed > 0
    ) {
      tips.push({
        id: `tip-${list.id}`,
        type: "tip",
        score: 50,
        category: list.category_key,
        text: `You're making progress on ${list.title}. Keep going.`,
      });
    }
  }

  return tips;
}