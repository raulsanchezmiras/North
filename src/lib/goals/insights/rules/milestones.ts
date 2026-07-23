import type { Insight, InsightContext } from "../types";

const MILESTONES = [10, 25, 50, 75, 100, 150, 200];

export function buildMilestones({
  items,
  year,
}: InsightContext): Insight[] {
  const completed = items.filter(
    (item) =>
      item.completed &&
      item.completed_at &&
      new Date(item.completed_at).getFullYear() === year,
  );

  const milestone = [...MILESTONES]
  .reverse()
  .find((n) => completed.length >= n);

if (!milestone) {
  return [];
}

return [
  {
    id: `milestone-${milestone}`,
    type: "milestone",
    score: 90 + milestone,
    text: `You’ve completed ${milestone} memories this year so far.`,
  },
];
}