import type { Insight, InsightContext } from "./types";
import { buildMilestones } from "./rules/milestones";
import { buildStreaks } from "./rules/streaks";
import { buildLatest } from "./rules/latest";
import { buildPace } from "./rules/pace";
import { applyEditorialRules } from "./editorial";
import { selectHighlights } from "./selector";
import { buildBigMonth } from "./rules/bigMonth";
import { buildCategoryMilestones } from "./rules/categoryMilestone";
import { buildSeasonal } from "./rules/seasonal";
import { buildFirsts } from "./rules/firsts";
import { buildComeback } from "./rules/comeback";
import { buildTravel } from "./rules/travel";
import { buildCollections } from "./rules/collection";
import { buildBigAchievements } from "./rules/bigAchievements";

export function getYearInsights(
  context: InsightContext,
): Insight[] {
  const insights = [
    ...buildMilestones(context),
    ...buildStreaks(context),
    ...buildLatest(context),
    ...buildPace(context),
    ...buildBigMonth(context),
    ...buildCategoryMilestones(context),
    ...buildSeasonal(context),
    ...buildFirsts(context),
    ...buildComeback(context),
    ...buildTravel(context),
    ...buildCollections(context),
    ...buildBigAchievements(context),
  ];

  insights.sort((a, b) => b.score - a.score);

  const finalInsights = applyEditorialRules(insights);

return selectHighlights(finalInsights);
}