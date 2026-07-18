import type { Tip, TipContext } from "./types";
import { buildAlmostFinished } from "./rules/almostFinished";
import { buildBehindGoals } from "./rules/behindGoals";

export function getYearTips(
  context: TipContext,
): Tip[] {
  const tips = [
    ...buildAlmostFinished(context),
    ...buildBehindGoals(context),
  ];

  tips.sort((a, b) => b.score - a.score);

  return tips.slice(0, 2);
}