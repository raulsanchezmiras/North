import type { Item, List } from "../queries";

const LABELS: Record<string, { singular: string; plural: string; verb: string }> = {
  books: { singular: "book", plural: "books", verb: "read" },
  cinema: { singular: "film", plural: "films", verb: "watched" },
  music: { singular: "album", plural: "albums", verb: "listened to" },
  tv_series: { singular: "series", plural: "series", verb: "finished" },
  travel: { singular: "trip", plural: "trips", verb: "made" },
  gastronomy: { singular: "place", plural: "places", verb: "tried" },
  arts_culture: { singular: "visit", plural: "visits", verb: "made" },
  fitness: { singular: "activity", plural: "activities", verb: "completed" },
  creative_projects: { singular: "project", plural: "projects", verb: "completed" },
  personal_goals: { singular: "goal", plural: "goals", verb: "achieved" },
};

function joinParts(parts: string[]) {
  if (parts.length === 1) return parts[0];

  if (parts.length === 2) {
    return `${parts[0]} and ${parts[1]}`;
  }

  return `${parts.slice(0, -1).join(", ")} and ${
    parts[parts.length - 1]
  }`;
}

export function getMonthSummary(
  items: Item[],
  lists: List[],
  year: number,
  month: number,
) {
  const counts: Record<string, number> = {};

  items
    .filter(
      (item) =>
        item.completed &&
        item.completed_at &&
        new Date(item.completed_at).getFullYear() === year &&
        new Date(item.completed_at).getMonth() === month,
    )
    .forEach((item) => {
      const list = lists.find((l) => l.id === item.list_id);

      if (!list) return;

      counts[list.category_key] =
        (counts[list.category_key] ?? 0) + 1;
    });

    const parts = Object.entries(counts)
  .map(
  ([category, count]) => {
    const label = LABELS[category];

    if (!label) return null;

    return `${label.verb} ${count} ${
      count === 1 ? label.singular : label.plural
    }`;
  },
)
.filter(
  (part): part is string => part !== null,
);

const firstSentence = parts.slice(0, 3);
const secondSentence = parts.slice(3);

if (parts.length === 0) {
  return "";
}

  if (secondSentence.length === 0) {
  return `This month you ${joinParts(firstSentence)}.`;
}

return `This month you ${joinParts(firstSentence)}. You also ${joinParts(
  secondSentence,
)}.`;
}