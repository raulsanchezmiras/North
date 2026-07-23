import type { Insight, InsightContext } from "../types";

export function buildCollections({
  items,
  lists,
}: InsightContext): Insight[] {
  return lists
    .filter((list) => {
      const listItems = items.filter(
        (item) => item.list_id === list.id,
      );

      return (
        listItems.length > 0 &&
        listItems.every((item) => item.completed)
      );
    })
    .map((list) => ({
      id: `collection-${list.id}`,
      type: "collection",
      score: 85,
      category: list.category_key,
      text: `You've completed your ${list.title} collection.`,
    }));
}