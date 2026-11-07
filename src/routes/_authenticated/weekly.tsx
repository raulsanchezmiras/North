
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import {
  addDays,
  addWeeks,
  format,
  isToday,
  startOfWeek,
  subWeeks,
} from "date-fns";
import { enGB } from "date-fns/locale";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
} from "lucide-react";

import { AppShell } from "@/components/goals/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, type CategoryKey } from "@/lib/goals/categories";
import { useProfile, useUserCategories } from "@/lib/goals/queries";

export const Route = createFileRoute("/_authenticated/weekly")({
  component: WeeklyPage,
});

type WeeklyTask = {
  id: string;
  title: string;
  category_key: CategoryKey;
  scheduled_date: string;
  completed: boolean;
  item_id: string | null;
};

type AvailableList = {
  id: string;
  title: string;
};

const categoryColors: Record<CategoryKey, string> = {
  music: "#C084FC",
  books: "#F59E0B",
  cinema: "#F87171",
  tv: "#FB923C",
  gastronomy: "#F472B6",
  creative: "#38BDF8",
  arts: "#A78BFA",
  travel: "#34D399",
  fitness: "#4ADE80",
  personal: "#94A3B8",
};

function WeeklyPage() {
  const queryClient = useQueryClient();
  const sensors = useSensors(
  useSensor(PointerSensor, {
    activationConstraint: { distance: 5 },
  }),
  useSensor(TouchSensor, {
    activationConstraint: { delay: 200, tolerance: 5 },
  }),
);

async function handleDragEnd(event: DragEndEvent) {
  const { active, over } = event;
  if (!over || active.id === over.id) return;

  const task = tasks.find((item) => item.id === active.id);
  const newDate = String(over.id);

  if (!task || !/^\d{4}-\d{2}-\d{2}$/.test(newDate)) return;
  if (task.scheduled_date === newDate) return;

  const { error } = await (supabase as any)
    .from("weekly_tasks")
    .update({ scheduled_date: newDate })
    .eq("id", task.id);

  if (error) {
    console.error("Weekly task move error:", error);
    return;
  }

  await queryClient.invalidateQueries({ queryKey: ["weekly_tasks"] });
}
  const { data: profile } = useProfile();
  const year = profile?.active_year ?? new Date().getFullYear();
  const { data: userCategories = [] } = useUserCategories(year);

  const categories = useMemo(
    () =>
      CATEGORIES.filter((category) =>
        userCategories.some(
          (userCategory) =>
            userCategory.category_key === category.key &&
            userCategory.enabled,
        ),
      ),
    [userCategories],
  );

  const [weekDate, setWeekDate] = useState(new Date());
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [categoryKey, setCategoryKey] = useState<CategoryKey>(
    categories[0]?.key ?? "personal",
  );
  const [linkedListId, setLinkedListId] = useState<string | null>(null);
  const [linkedItemId, setLinkedItemId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const weekStart = startOfWeek(weekDate, { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 6);
  const startDate = format(weekStart, "yyyy-MM-dd");
  const endDate = format(weekEnd, "yyyy-MM-dd");

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["weekly_tasks", startDate],
    queryFn: async (): Promise<WeeklyTask[]> => {
      const { data, error } = await (supabase as any)
        .from("weekly_tasks")
        .select("*")
        .gte("scheduled_date", startDate)
        .lte("scheduled_date", endDate)
        .order("scheduled_date")
        .order("created_at");

      if (error) throw error;
      return (data ?? []) as WeeklyTask[];
    },
  });

  const { data: availableLists = [] } = useQuery({
    queryKey: ["weekly_available_lists", categoryKey, year],
    enabled: !!activeDate,
    queryFn: async (): Promise<AvailableList[]> => {
      const { data, error } = await (supabase as any)
        .from("lists")
        .select("id, title")
        .eq("category_key", categoryKey)
        .eq("year", year)
        .order("position")
        .order("title");

      if (error) throw error;
      return (data ?? []) as AvailableList[];
    },
  });

  const saveTask = useMutation({
  mutationFn: async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle || !activeDate) return;

    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error("Not authenticated");

    let itemId = linkedItemId;

    if (linkedListId) {
      if (linkedItemId) {
        const { error: itemError } = await (supabase as any)
          .from("items")
          .update({
            title: cleanTitle,
            list_id: linkedListId,
          })
          .eq("id", linkedItemId);

        if (itemError) throw itemError;
      } else {
        const { data: lastItem, error: positionError } = await (supabase as any)
          .from("items")
          .select("position")
          .eq("list_id", linkedListId)
          .order("position", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (positionError) throw positionError;

        const { data: newItem, error: insertItemError } = await (supabase as any)
          .from("items")
          .insert({
  user_id: authData.user.id,
  list_id: linkedListId,
  title: cleanTitle,
  position: (lastItem?.position ?? -1) + 1,
  completed: false,
})
          .select("id")
          .single();

        if (insertItemError) throw insertItemError;
        itemId = newItem.id;
      }
    } else {
      itemId = null;
    }

    if (editingTask) {
      const { error } = await (supabase as any)
        .from("weekly_tasks")
        .update({
          title: cleanTitle,
          category_key: categoryKey,
          item_id: itemId,
        })
        .eq("id", editingTask);

      if (error) throw error;
    } else {
      const { error } = await (supabase as any)
        .from("weekly_tasks")
        .insert({
          user_id: authData.user.id,
          title: cleanTitle,
          category_key: categoryKey,
          scheduled_date: activeDate,
          item_id: itemId,
        });

      if (error) throw error;
    }
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["weekly_tasks"] });
    queryClient.invalidateQueries({ queryKey: ["items"] });
    queryClient.invalidateQueries({ queryKey: ["items_all"] });
    closeForm();
  },
  onError: (error) => {
    console.error("Weekly save error:", error);
    setErrorMessage("Couldn't save the task. Please try again.");
  },
});

  const toggleTask = useMutation({
    mutationFn: async (task: WeeklyTask) => {
      const nextCompleted = !task.completed;

      if (nextCompleted && task.item_id) {
        const { error: itemError } = await (supabase as any)
          .from("items")
          .update({
            completed: true,
            completed_at: new Date().toISOString(),
          })
          .eq("id", task.item_id);

        if (itemError) throw itemError;
      }

      const { error } = await (supabase as any)
        .from("weekly_tasks")
        .update({ completed: nextCompleted })
        .eq("id", task.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["weekly_tasks"] });
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["items_all"] });
    },
  });

  const deleteTask = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any)
        .from("weekly_tasks")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["weekly_tasks"] }),
  });

  function closeForm() {
    setActiveDate(null);
    setEditingTask(null);
    setTitle("");
    setLinkedListId(null);
    setLinkedItemId(null);
    setErrorMessage("");
  }

  function openNewTask(date: string) {
    setActiveDate(date);
    setEditingTask(null);
    setTitle("");
    setCategoryKey(categories[0]?.key ?? "personal");
    setLinkedListId(null);
    setLinkedItemId(null);
    setErrorMessage("");
  }

  async function openEditTask(task: WeeklyTask) {
    setActiveDate(task.scheduled_date);
    setEditingTask(task.id);
    setTitle(task.title);
    setCategoryKey(task.category_key);
    setLinkedItemId(task.item_id ?? null);
    setLinkedListId(null);
    setErrorMessage("");

    if (task.item_id) {
      const { data, error } = await (supabase as any)
        .from("items")
        .select("list_id")
        .eq("id", task.item_id)
        .maybeSingle();

      if (!error && data) {
        setLinkedListId(data.list_id);
      }
    }
  }

  const days = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index),
  );

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="font-display text-[28px] text-white">Weekly</h1>
        <p className="mt-2 text-sm text-white/50">
          Make room for what matters.
        </p>
      </div>

      <div className="mb-7 flex items-center justify-between">
        <button
          onClick={() => setWeekDate(subWeeks(weekDate, 1))}
          className="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
          aria-label="Previous week"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="text-center">
          <p className="text-sm text-white">
            {format(weekStart, "d MMM", { locale: enGB })} –{" "}
            {format(weekEnd, "d MMM yyyy", { locale: enGB })}
          </p>
          <button
            onClick={() => setWeekDate(new Date())}
            className="mt-1 text-xs text-white/40 transition hover:text-white/80"
          >
            Go to this week
          </button>
        </div>

        <button
          onClick={() => setWeekDate(addWeeks(weekDate, 1))}
          className="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
          aria-label="Next week"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <p className="text-xs text-white/45">
          {completedCount} of {tasks.length} completed
        </p>
        <div className="h-1.5 w-28 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-white/70 transition-all"
            style={{
              width: tasks.length
                ? `${(completedCount / tasks.length) * 100}%`
                : "0%",
            }}
          />
        </div>
      </div>

      {isLoading ? (
        <p className="py-10 text-center text-sm text-white/40">
          Loading your week...
        </p>
      ) : (
        <DndContext
  sensors={sensors}
  collisionDetection={closestCorners}
  onDragEnd={handleDragEnd}
>
  <div className="space-y-3">
          {days.map((day) => {
            const date = format(day, "yyyy-MM-dd");
            const dayTasks = tasks.filter(
              (task) => task.scheduled_date === date,
            );
            const today = isToday(day);

            return (
              <DroppableDay
    key={date}
    id={date}
  className={`rounded-2xl border p-4 ${
    today
      ? "border-white/20 bg-white/[0.07]"
      : "border-white/[0.08] bg-white/[0.025]"
  }`}
>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <h2
                      className={`text-sm font-medium ${
                        today ? "text-white" : "text-white/75"
                      }`}
                    >
                      {format(day, "EEEE", { locale: enGB })}
                    </h2>
                    <span className="text-xs text-white/35">
                      {format(day, "d MMM", { locale: enGB })}
                    </span>
                    {today && (
                      <span className="text-[10px] uppercase tracking-wider text-white/50">
                        Today
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => openNewTask(date)}
                    className="rounded-full p-1.5 text-white/40 transition hover:bg-white/10 hover:text-white"
                    aria-label="Add task"
                  >
                    <Plus size={17} />
                  </button>
                </div>

                <div className="space-y-2">
                  {dayTasks.map((task) => {
                    const color = categoryColors[task.category_key];

                    return (
  <DraggableTask key={task.id} id={task.id}>
    <div className="group flex items-center gap-3">
                        <button
                          onClick={() => toggleTask.mutate(task)}
                          className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border transition ${
                            task.completed
                              ? "border-white/70 bg-white/80 text-black"
                              : "border-white/30 hover:border-white/70"
                          }`}
                          aria-label={
                            task.completed
                              ? "Mark as incomplete"
                              : "Mark as complete"
                          }
                        >
                          {task.completed && <Check size={11} />}
                        </button>

                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                        />

                        <span
                          className={`min-w-0 flex-1 text-sm ${
                            task.completed
                              ? "text-white/30 line-through"
                              : "text-white/80"
                          }`}
                        >
                          {task.title}
                        </span>

                        <button
                          onClick={() => openEditTask(task)}
                          className="p-1 text-white/30 opacity-0 transition hover:text-white group-hover:opacity-100"
                          aria-label="Edit task"
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          onClick={() => deleteTask.mutate(task.id)}
                          className="p-1 text-white/30 opacity-0 transition hover:text-red-300 group-hover:opacity-100"
                          aria-label="Delete task"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                          </DraggableTask>
                    );
                  })}

                  {dayTasks.length === 0 && (
                    <p className="py-1 text-xs text-white/25">
                      Nothing planned
                    </p>
                  )}
                </div>

                {activeDate === date && (
                  <form
                    className="mt-4 space-y-3 border-t border-white/10 pt-4"
                    onSubmit={(event) => {
                      event.preventDefault();
                      saveTask.mutate();
                    }}
                  >
                    <input
                      autoFocus
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="What do you want to do?"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/30 focus:border-white/30"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      {categories.map((category) => {
                        const selected = categoryKey === category.key;

                        return (
                          <button
                            key={category.key}
                            type="button"
                            onClick={() => {
                              setCategoryKey(category.key);
                              setLinkedListId(null);
                              setLinkedItemId(null);
                            }}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                              selected
                                ? "border-white/30 bg-white/15 text-white"
                                : "border-white/10 bg-white/[0.03] text-white/55 hover:bg-white/[0.08]"
                            }`}
                          >
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{
                                backgroundColor: categoryColors[category.key],
                              }}
                            />
                            {category.title}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <label className="mb-2 block text-xs text-white/45">
                        Add to a list (optional)
                      </label>
                      <select
  value={linkedListId ?? ""}
  onChange={(event) => {
    setLinkedListId(event.target.value || null);
    if (!event.target.value) setLinkedItemId(null);
  }}
  className="w-full appearance-none rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-white outline-none transition hover:border-white/20 focus:border-white/30"
  style={{
    colorScheme: "dark",
    backgroundImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 14px center",
  }}
>
  <option value="">No list</option>
  {availableLists.map((list) => (
    <option
      key={list.id}
      value={list.id}
      className="bg-[#171923] text-white"
    >
      {list.title}
    </option>
  ))}
</select>
                    </div>

                    {errorMessage && (
                      <p className="text-xs text-red-300">{errorMessage}</p>
                    )}

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={closeForm}
                        className="rounded-lg p-2 text-white/50 hover:text-white"
                      >
                        <X size={17} />
                      </button>
                      <button
                        type="submit"
                        disabled={!title.trim() || saveTask.isPending}
                        className="rounded-lg bg-white px-4 py-2 text-xs font-medium text-black transition disabled:opacity-40"
                      >
                        {saveTask.isPending
                          ? "Saving..."
                          : editingTask
                            ? "Save changes"
                            : "Add task"}
                      </button>
                    </div>
                  </form>
                )}
              </DroppableDay>
            );
          })}
          </div>
      </DndContext>
      )}
    </AppShell>
  );
}
function DroppableDay({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className: string;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <section
      ref={setNodeRef}
      className={className}
      style={{
        outline: isOver ? "1px solid rgba(255,255,255,0.35)" : "none",
      }}
    >
      {children}
    </section>
  );
}
function DraggableTask({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({ id });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
        opacity: isDragging ? 0.5 : 1,
        touchAction: "none",
      }}
    >
      {children}
    </div>
  );
}