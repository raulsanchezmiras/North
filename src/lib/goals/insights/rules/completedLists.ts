import type { Insight, InsightContext } from "../types";

export function buildCompletedLists({
  items,
  lists,
}: InsightContext): Insight[] {
  return lists
    .filter((list) => {
      const listItems = items.filter((item) => item.list_id === list.id);

      return (
        listItems.length > 0 &&
        listItems.every((item) => item.completed)
      );
    })
    .map((list) => ({
      id: `list-${list.id}`,
      type: "list_completed",
      score: 100,
      category: list.category_key,
      text: `You've completed your ${list.title} list.`,
    }));
}