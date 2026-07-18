import type { Tip, TipContext } from "../types";

export function buildBehindGoals({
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
        completed < list.target * 0.5
      );
    })
    .map((list) => ({
      id: `behind-${list.id}`,
      score: 90,
      text: `You're behind on your ${list.title} goal.`,
    }));
}