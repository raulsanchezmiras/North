import type { Insight, InsightContext } from "../types";

const DAYS = 30;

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

export function buildLatest({
  items,
  lists,
}: InsightContext): Insight[] {
  const now = new Date();

  return items
    .filter((item) => item.completed && item.completed_at)
    .filter((item) => {
      const diff =
        (now.getTime() - new Date(item.completed_at!).getTime()) /
        (1000 * 60 * 60 * 24);

      return diff <= DAYS;
    })
    .sort(
      (a, b) =>
        new Date(b.completed_at!).getTime() -
        new Date(a.completed_at!).getTime(),
    )
    .slice(0, 10)
    .map((item) => {
      const list = lists.find((l) => l.id === item.list_id)!;

      const build =
        CATEGORY_VERBS[list.category_key] ??
        ((title: string) => `You recently completed ${title}.`);

      const displayTitle =
        list.category_key === "tv" &&
        /season/i.test(item.title)
          ? `${list.title} · ${item.title}`
          : item.title;

      return {
        id: item.id,
        type: "recent",
        score: 45,
        category: list.category_key,
        text: build(displayTitle),
        titles: [displayTitle],
      };
    });
}