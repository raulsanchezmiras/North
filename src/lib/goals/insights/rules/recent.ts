import type { Insight, InsightContext } from "../types";

const CATEGORY_VERBS: Record<string, (title: string) => string> = {
  books: (title) => `You recently finished ${title}.`,
  cinema: (title) => `You recently watched ${title}.`,
  tv_series: (title) => `You recently finished ${title}.`,
  music: (title) => `You recently discovered ${title}.`,
  travel: (title) => `You recently travelled to ${title}.`,
  gastronomy: (title) => `You recently tried ${title}.`,
  arts_culture: (title) => `You recently visited ${title}.`,
  fitness: (title) => `You recently completed ${title}.`,
  creative_projects: (title) => `You recently completed ${title}.`,
  personal_goals: (title) => `You recently achieved ${title}.`,
};

export function buildRecentHighlights({
  items,
  lists,
  year,
}: InsightContext): Insight[] {
  return items
    .filter((item) => item.completed && item.completed_at)
    .filter(
      (item) => new Date(item.completed_at!).getFullYear() === year,
    )
    .sort(
      (a, b) =>
        new Date(b.completed_at!).getTime() -
        new Date(a.completed_at!).getTime(),
    )
    .map((item) => {
      const list = lists.find((l) => l.id === item.list_id)!;

      const build =
        CATEGORY_VERBS[list.category_key] ??
        ((title: string) => `You recently completed ${title}.`);

      return {
        id: item.id,
        type: "recent",
        score: 40,
        category: list.category_key,
        text: build(item.title),
        titles: [item.title],
      };
    });
}