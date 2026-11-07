import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { CategoryKey } from "./categories";
import { CATEGORIES } from "./categories";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

export type Profile = {
  id: string;
  display_name: string | null;
  username: string | null;
  avatar_url: string | null;
  onboarded: boolean;
  active_year: number;
};


export type UserCategory = {
  id: string;
  year: number;
  category_key: CategoryKey;
  enabled: boolean;
  target: number;
};

export type List = {
  id: string;
  year: number;
  category_key: CategoryKey;
  title: string;
  target: number;
  position: number;
};

export type Item = {
  id: string;
  list_id: string;
  title: string;
  subtitle: string | null;
  metadata: Record<string, any> | null;
  completed: boolean;
  completed_at: string | null;
  position: number;
  created_at: string;
};

async function requireUser() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Not authenticated");
  return data.user;
}

/* ---------------- Profile ---------------- */
export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async (): Promise<Profile | null> => {
      const user = await requireUser();
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      return (data as Profile | null) ?? null;
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<Profile>) => {
      const user = await requireUser();
      const { error } = await supabase.from("profiles").update(patch).eq("id", user.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

/* ---------------- Categories ---------------- */
export function useUserCategories(year: number) {
  return useQuery({
    queryKey: ["user_categories", year],
    queryFn: async (): Promise<UserCategory[]> => {
      const user = await requireUser();
      const { data, error } = await supabase
        .from("user_categories")
        .select("*")
        .eq("user_id", user.id)
        .eq("year", year);
      if (error) throw error;
      return (data as UserCategory[]) ?? [];
    },
    enabled: !!year,
  });
}

export function useAvailableYears() {
  return useQuery({
    queryKey: ["available_years"],
    queryFn: async (): Promise<number[]> => {
      const user = await requireUser();

      const { data, error } = await supabase
        .from("user_categories")
        .select("year")
        .eq("user_id", user.id);

      if (error) throw error;

      return [...new Set((data ?? []).map((r) => r.year))]
        .sort((a, b) => b - a);
    },
  });
}

export function useSeedYear() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      year,
      selections,
    }: {
      year: number;
      selections: { key: CategoryKey; enabled: boolean; target: number }[];
    }) => {
      const user = await requireUser();
      const rows = selections.map((s) => ({
        user_id: user.id,
        year,
        category_key: s.key,
        enabled: s.enabled,
        target: s.target,
      }));
      const { error } = await supabase
        .from("user_categories")
        .upsert(rows, { onConflict: "user_id,year,category_key" });
      if (error) throw error;
    },
    onSuccess: (_d, v) => {
      qc.invalidateQueries({ queryKey: ["user_categories", v.year] });
    },
  });
}

export function useUpdateCategoryTarget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      year,
      key,
      target,
    }: {
      year: number;
      key: CategoryKey;
      target: number;
    }) => {
      const user = await requireUser();
      const { error } = await supabase
        .from("user_categories")
        .update({ target })
        .eq("user_id", user.id)
        .eq("year", year)
        .eq("category_key", key);
      if (error) throw error;
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ["user_categories", v.year] }),
  });
}

/* ---------------- Lists & Items ---------------- */
export function useLists(year: number, categoryKey?: CategoryKey) {
  return useQuery({
    queryKey: ["lists", year, categoryKey ?? "all"],
    queryFn: async (): Promise<List[]> => {
      const user = await requireUser();
      let q = supabase
        .from("lists")
        .select("*")
        .eq("user_id", user.id)
        .eq("year", year)
        .order("position", { ascending: true });
      if (categoryKey) q = q.eq("category_key", categoryKey);
      const { data, error } = await q;
      if (error) throw error;
      return (data as List[]) ?? [];
    },
    enabled: !!year,
  });
}

export function useAllItems(year: number) {
  // Fetch all items for the year (via user_id) — used to compute progress on Home
  return useQuery({
    queryKey: ["items_all", year],
    queryFn: async (): Promise<Item[]> => {
      const user = await requireUser();
      // Join lists to filter by year
      const { data, error } = await supabase
        .from("items")
        .select("*, lists!inner(year, category_key)")
        .eq("user_id", user.id)
        .eq("lists.year", year);
      if (error) throw error;
      return (data as unknown as Item[]) ?? [];
    },
    enabled: !!year,
  });
}

export function useItems(listId: string | undefined) {
  return useQuery({
    queryKey: ["items", listId],
    queryFn: async (): Promise<Item[]> => {
      if (!listId) return [];
      const { data, error } = await supabase
        .from("items")
        .select("*")
        .eq("list_id", listId);
      if (error) throw error;
      const rows = (data as unknown as Item[]) ?? [];
      // Pending first (by created_at desc), then completed by completed_at desc
      return rows.slice().sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (a.completed) {
          const ad = a.completed_at ?? "";
          const bd = b.completed_at ?? "";
          if (ad !== bd) return ad < bd ? 1 : -1;
        }
        return (a.created_at ?? "") < (b.created_at ?? "") ? 1 : -1;
      });
    },
    enabled: !!listId,
  });
}


export function useCreateList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { year: number; category_key: CategoryKey; title: string; target: number }) => {
      const user = await requireUser();
      const { error } = await supabase.from("lists").insert({
        user_id: user.id,
        ...input,
      });
      if (error) throw error;
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ["lists", v.year] }),
  });
}

export function useUpdateList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<List> }) => {
      const { error } = await supabase.from("lists").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["lists"] }),
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<UserCategory>;
    }) => {
      const { error } = await supabase
        .from("user_categories")
        .update(patch)
        .eq("id", id);

      if (error) throw error;
    },

    onSuccess: () => {
      qc.invalidateQueries();
    },
  });
}

export function useDeleteList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("lists").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lists"] });
      qc.invalidateQueries({ queryKey: ["items_all"] });
    },
  });
}

export function useCreateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
  list_id: string;
  title: string;
  subtitle?: string | null;
  completed?: boolean;
  completed_at?: string | null;
}) => {
      const user = await requireUser();
      const { error } = await supabase
  .from("items")
  .insert({
  user_id: user.id,
  list_id: input.list_id,
  title: input.title,
  subtitle: input.subtitle ?? null,
  completed: input.completed ?? false,
  completed_at: input.completed_at ?? null,
} as any);
      if (error) throw error;
    },
    onSuccess: (_d, v) => {
      qc.invalidateQueries({ queryKey: ["items", v.list_id] });
      qc.invalidateQueries({ queryKey: ["items_all"] });
    },
  });
}

export function useUpdateItem() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Item> }) => {
      const { error } = await supabase
        .from("items")
        .update(patch as any)
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["items_all"] });
    },
  });
}

export function useDeleteItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["items_all"] });
    },
  });
}

/* ---------------- Derived ---------------- */
export type CategoryView = {
  key: CategoryKey;
  title: string;
  medal: string;
  target: number;
  completed: number;
  lastCompletedAt: string | null;
};

export function buildCategoryViews(
  cats: UserCategory[],
  lists: List[],
  items: Item[],
): CategoryView[] {
  const enabled = new Map(cats.filter((c) => c.enabled).map((c) => [c.category_key, c]));
  const listById = new Map(lists.map((l) => [l.id, l]));
  const perCatCompleted = new Map<CategoryKey, number>();
  const perCatLast = new Map<CategoryKey, string | null>();
  for (const it of items) {
    const l = listById.get(it.list_id);
    if (!l) continue;
    if (!it.completed) continue;
    perCatCompleted.set(l.category_key, (perCatCompleted.get(l.category_key) ?? 0) + 1);
    const prev = perCatLast.get(l.category_key);
    if (it.completed_at && (!prev || it.completed_at > prev)) {
      perCatLast.set(l.category_key, it.completed_at);
    }
  }
  return CATEGORIES.filter((c) => enabled.has(c.key)).map((c) => ({
    key: c.key,
    title: c.title,
    medal: c.medal,
    target: enabled.get(c.key)!.target,
    completed: perCatCompleted.get(c.key) ?? 0,
    lastCompletedAt: perCatLast.get(c.key) ?? null,
  }));
}
