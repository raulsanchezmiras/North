import type { Insight } from "./types";

function joinTitles(titles: string[]) {
  if (titles.length === 1) return titles[0];

  if (titles.length === 2) {
    return `${titles[0]} and ${titles[1]}`;
  }

  return `${titles.slice(0, -1).join(", ")} and ${
    titles[titles.length - 1]
  }`;
}

export function applyEditorialRules(
  insights: Insight[],
): Insight[] {
  const merged: Insight[] = [];

  for (const insight of insights) {
    const existing = merged.find(
      (h) =>
        h.type === insight.type &&
        h.category === insight.category,
    );

    if (existing && existing.type === "recent") {
      existing.titles = [
        ...(existing.titles ?? []),
        ...(insight.titles ?? []),
      ];

      const verb = existing.text.split(existing.titles[0])[0];

      existing.text = `${verb}${joinTitles(existing.titles)}.`;

      continue;
    }

    merged.push({ ...insight });
  }

  merged.forEach((insight) => {
    delete insight.titles;
  });

  return merged;
}