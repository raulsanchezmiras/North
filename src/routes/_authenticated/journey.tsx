import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppShell } from "@/components/goals/AppShell";
import { YearActivity } from "@/components/goals/YearActivity";
import {
  buildCategoryViews,
  useAllItems,
  useLists,
  useProfile,
  useUserCategories,
} from "@/lib/goals/queries";

export const Route = createFileRoute("/_authenticated/journey")({
  component: JourneyPage,
});

function JourneyPage() {
    const { data: profile } = useProfile();

const year = profile?.active_year ?? new Date().getFullYear();

const { data: cats = [] } = useUserCategories(year);
const { data: lists = [] } = useLists(year);
const { data: items = [] } = useAllItems(year);

const views = useMemo(
  () => buildCategoryViews(cats, lists, items),
  [cats, lists, items]
);
const months = Array.from({ length: 12 }, (_, i) => i + 1);
  return (
    <AppShell>
      <h1 className="font-display text-[28px] text-white">
        My Journey
      </h1>

      <p className="mt-2 text-[14px] text-white/60">
        Your collection, one month at a time.
      </p>
      <YearActivity
  items={items}
  lists={lists}
  year={year}
/>
    </AppShell>
  );
}