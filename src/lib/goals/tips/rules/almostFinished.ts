import type { Tip, TipContext } from "../types";

export function buildAlmostFinished({
  items,
  lists,
}: TipContext): Tip[] {
  return lists
    .filter((list) => {
      const completed = items.filter(
        (item) =>
          item.list_id === list.id &&
          item.completed,
      ).length;

      return (
        list.target > 0 &&
        completed === list.target - 1
      );
    })
    .map((list) => ({
      id: `almost-${list.id}`,
      score: 100,
      text: `Just one more to complete your ${list.title} collection.`,
    }));
}