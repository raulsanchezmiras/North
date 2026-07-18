import type { Item, List, CategoryView } from "./queries";

export type MonthlyCategory = {
  key: string;
  title: string;
  medal: string;
  completed: number;
};

export type MonthlySummary = {
  monthName: string;
  completed: number;
  categories: MonthlyCategory[];
};

export function buildMonthlySummary(
  year: number,
  lists: List[],
  items: Item[],
  views: CategoryView[],
): MonthlySummary {

  const currentMonth = new Date().getMonth();

  const completedItems = items.filter((item) => {
    if (!item.completed || !item.completed_at) return false;

    const d = new Date(item.completed_at);

    return (
      d.getFullYear() === year &&
      d.getMonth() === currentMonth
    );
  });

  const categories = views
    .map((view) => ({
      key: view.key,
      title: view.title,
      medal: view.medal,
      completed: completedItems.filter((item) => {
        const list = lists.find((l) => l.id === item.list_id);
        return list?.category_key === view.key;
      }).length,
    }))
    .filter((c) => c.completed > 0)
    .sort((a, b) => b.completed - a.completed);

  return {
    monthName: new Intl.DateTimeFormat("en", {
      month: "long",
    }).format(new Date(year, currentMonth)),

    completed: completedItems.length,

    categories,
  };
}
export const EMPTY_MONTH_MESSAGES = [
  "Maybe it's finally time to read that classic novel you've always meant to.",
];
export function randomEmptyMonthMessage() {
  return EMPTY_MONTH_MESSAGES[
    Math.floor(Math.random() * EMPTY_MONTH_MESSAGES.length)
  ];
}