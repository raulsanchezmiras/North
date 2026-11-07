import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/goals/AppShell";
import { Medal } from "@/components/goals/Medal";
import { ProgressBar } from "@/components/goals/ProgressBar";
import { fireCelebrate } from "@/components/goals/Celebrate";
import {
  CATEGORY_MAP,
  CATEGORY_EXTRA_FIELDS,
  type CategoryKey,
} from "@/lib/goals/categories";
import {
  buildCategoryViews,
  useAllItems,
  useCreateItem,
  useCreateList,
  useDeleteItem,
  useDeleteList,
  useItems,
  useLists,
  useProfile,
  useUpdateCategory,
  useUpdateItem,
  useUpdateList,
  useUserCategories,
  type List,
} from "@/lib/goals/queries";
import { paceStatus, perMonthNeeded, statusLabel, yearProgress } from "@/lib/goals/calc";
import { ChevronLeft, ChevronDown, ChevronUp, Plus, Pencil, Trash2, Check, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/category/$key")({
  component: CategoryPage,
});

const LAST_LIST_KEY = "goals.last_list_per_category";

function loadLastList(catKey: string): string | null {
  try {
    const raw = localStorage.getItem(LAST_LIST_KEY);
    if (!raw) return null;
    return (JSON.parse(raw) as Record<string, string>)[catKey] ?? null;
  } catch {
    return null;
  }
}
function saveLastList(catKey: string, listId: string) {
  try {
    const raw = localStorage.getItem(LAST_LIST_KEY);
    const obj = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    obj[catKey] = listId;
    localStorage.setItem(LAST_LIST_KEY, JSON.stringify(obj));
  } catch {
    /* ignore */
  }
}

function CategoryPage() {
  const { key } = Route.useParams();
  const meta = CATEGORY_MAP[key as CategoryKey];
  if (!meta) throw notFound();
  const { data: profile } = useProfile();
  const year = profile?.active_year ?? new Date().getFullYear();
  const { data: cats = [] } = useUserCategories(year);
  const { data: lists = [] } = useLists(year, meta.key);
  const { data: allLists = [] } = useLists(year);
  const { data: allItems = [] } = useAllItems(year);
  const views = buildCategoryViews(cats, allLists, allItems);
  const currentView = views.find((v) => v.key === meta.key);
  const createList = useCreateList();
  const updateCategory = useUpdateCategory();
  const [editingTarget, setEditingTarget] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");
  const [newListTarget, setNewListTarget] = useState<number>(10);
  const [activeListId, setActiveListId] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const availableSuggestions = meta.suggestedLists.filter(
  (suggestion) =>
    !lists.some(
      (list) => list.title.toLowerCase() === suggestion.toLowerCase()
    )
);

  useEffect(() => {
    if (activeListId) return;
    if (!lists.length) return;
    const last = loadLastList(meta.key);
    if (last && lists.some((l) => l.id === last)) setActiveListId(last);
    else setActiveListId(lists[0].id);
  }, [lists, meta.key, activeListId]);

  const catCfg = cats.find((c) => c.category_key === meta.key);
  const categoryTarget = catCfg?.target ?? meta.defaultTarget;
  const [targetValue, setTargetValue] = useState(categoryTarget);

useEffect(() => {
  setTargetValue(categoryTarget);
}, [categoryTarget]);
  const categoryCompleted = currentView?.completed ?? 0;
  const categoryLimitReached = categoryCompleted >= categoryTarget;
  const yp = yearProgress(year);

  return (
    <AppShell>
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-[12px] font-medium text-white/90 hover:text-white"
      >
        <ChevronLeft size={14} /> Home
      </Link>

      <header className="animate-fade-up mt-2 flex items-start gap-3">
        <Medal src={meta.medal} alt={meta.title} size={52} active forceColor />
        <div className="min-w-0 max-w-[260px]">
          <h1 className="font-display truncate text-[24px] leading-tight tracking-tight text-white">
            {meta.title}
          </h1>
                    <p className="mt-1 text-[15px] leading-6 text-white/60">
  {meta.description}
</p>
          <div className="mt-3.5 flex items-center gap-1 text-[13px] text-white/70 tabular-nums flex-wrap">
  {year} · {editingTarget ? (
  <>
    <input
      type="number"
      min={1}
      value={targetValue}
      onChange={(e) =>
        setTargetValue(Number(e.target.value))
      }
      className="w-16 rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-center text-sm text-white outline-none"
    />

    <button
      onClick={async () => {
        if (!catCfg) return;

        await updateCategory.mutateAsync({
          id: catCfg.id,
          patch: {
            target: targetValue,
          },
        });

        setEditingTarget(false);
      }}
    className="grid h-7 w-7 place-items-center rounded-lg bg-white/15 text-white transition hover:bg-white/25"
>
      <Check size={12} />
    </button>

    <button
      onClick={() => {
        setTargetValue(categoryTarget);
        setEditingTarget(false);
      }}
    className="grid h-7 w-7 place-items-center rounded-lg bg-white/15 text-white transition hover:bg-white/25"
>
      <X size={12} />
    </button>
  </>
) : (
  <>
    Target {categoryTarget}

    <button
      onClick={() => setEditingTarget(true)}
      className="ml-1"
    >
      <Pencil size={11} />
    </button>
  </>
)} ·{" "}
  {Math.round(
    ((currentView?.completed ?? 0) / Math.max(categoryTarget, 1)) * 100
  )}
  % completed
</div>
        </div>
      </header>

      <section className="mt-4 space-y-3">
        {lists.map((list) => (
          <ListCard
            key={list.id}
            list={list}
            year={year}
            yf={yp.fraction}
            daysRemaining={yp.daysRemaining}
            categoryTarget={categoryTarget}
            categoryCompleted={currentView?.completed ?? 0}
            catKey={meta.key}
            defaultOpen={activeListId === list.id}
            onOpen={() => {
              setActiveListId(list.id);
              saveLastList(meta.key, list.id);
            }}
          />
        ))}
{lists.length > 0 && availableSuggestions.length > 0 && !adding && (
  <div className="mt-5 flex justify-center">
    <button
  onClick={() => setShowSuggestions((v) => !v)}
  className="mt-5 flex w-full items-center justify-center gap-1.5 text-[13px] text-white/60 transition hover:text-white"
>
  {showSuggestions ? (
    <>
      <ChevronUp size={14} />
      Hide ideas
    </>
  ) : (
    <>
      <ChevronDown size={14} />
      Explore list ideas
    </>
  )}
</button>
  </div>
)}
        {(lists.length === 0 || showSuggestions) && !adding && (
  <div className="mt-5">
    <p className="mb-4 text-center text-[14px] leading-6 text-white/55">
  Choose a collection below or create your own.
</p>

    <div className="flex flex-wrap justify-center gap-2">
      {availableSuggestions.map((name) => (
        <button
          key={name}
          onClick={() => {
  if (categoryLimitReached) {
    alert(
      `You've reached this year's ${meta.title.toLowerCase()} goal.\n\nIf you'd like to add a new list, increase your category goal first.`
    );
    return;
  }

  setNewListTitle(name);
  setAdding(true);
  setShowSuggestions(false);
}}
          className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          {name}
        </button>
      ))}
    </div>
  </div>
)}
        {!adding ? (
          <button
  onClick={() => {
    if (categoryLimitReached) {
      alert(
        `You've reached this year's ${meta.title.toLowerCase()} goal.\n\nIf you'd like to add a new list, increase your category goal first.`
      );
      return;
    }

    setAdding(true);
  }}
  className="mt-5 flex w-full items-center justify-center gap-1.5 text-[13px] text-white/60 transition hover:text-white"
>
  <Plus size={14} />
  Create your own
</button>
        ) : (
          <div className="animate-expand p-3">
  <div className="flex flex-wrap items-center gap-2">
    <input
      autoFocus
      value={newListTitle}
      onChange={(e) => setNewListTitle(e.target.value)}
      onKeyDown={async (e) => {
        if (e.key === "Enter" && newListTitle.trim()) submit();
        if (e.key === "Escape") cancel();
      }}
      placeholder="List name"
      className="flex-1 min-w-[160px] rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white outline-none placeholder:text-white/40"
    />

    <input
      type="number"
      min={1}
      value={newListTarget}
      onChange={(e) => setNewListTarget(Math.max(1, Number(e.target.value) || 1))}
      className="w-12 rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 text-right text-sm tabular-nums text-white outline-none"
    />

    <button
      onClick={submit}
      disabled={createList.isPending || !newListTitle.trim()}
      className="rounded-lg bg-white/15 px-3 py-1.5 text-white transition hover:bg-white/25 disabled:opacity-50"
    >
      Add
    </button>

    <button
      onClick={cancel}
      className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/5 text-white/50 transition hover:bg-white/10 hover:text-white"
    >
      <X size={14} />
    </button>
  </div>
</div>
        )}

      </section>
    </AppShell>
  );

  async function submit() {
    if (!newListTitle.trim()) return;
    await createList.mutateAsync({
      year,
      category_key: meta.key,
      title: newListTitle.trim(),
      target: newListTarget,
    });
    setNewListTitle("");
    setNewListTarget(10);
    setAdding(false);
  }
  function cancel() {
    setNewListTitle("");
    setNewListTarget(10);
    setAdding(false);
  }
}

function emptyMessage(key: CategoryKey): string {
  const messages: Record<CategoryKey, string> = {
    music: "Start building your listening year.",
    books: "Start building your reading year.",
    cinema: "Your first film of the year is waiting.",
    tv: "No series tracked yet.",
    gastronomy: "Your first restaurant is waiting.",
    creative: "Your next creative project starts here.",
    arts: "Add your first exhibition.",
    travel: "Your first trip is waiting.",
    fitness: "Start moving. First session waiting.",
    personal: "Set your first personal win of the year.",
  };
  return messages[key];
}

function ListCard({
  list,
  yf,
  daysRemaining,
  categoryTarget,
  categoryCompleted,
  catKey,
  defaultOpen,
  onOpen,
}: {
  list: List;
  year: number;
  yf: number;
  daysRemaining: number;
  categoryTarget: number;
  categoryCompleted: number;
  catKey: CategoryKey;
  defaultOpen: boolean;
  onOpen: () => void;
}) {
  const { data: items = [] } = useItems(list.id);
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();
  const deleteItem = useDeleteItem();
  const updateList = useUpdateList();
  const deleteList = useDeleteList();
  const extraConfig = CATEGORY_EXTRA_FIELDS[catKey] ?? [];

  const [addTitle, setAddTitle] = useState("");
  const [addDate, setAddDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [addingItem, setAddingItem] = useState(false);
  const [editingList, setEditingList] = useState(false);
  const [title, setTitle] = useState(list.title);
  const [target, setTarget] = useState(list.target);
  const inputRef = useRef<HTMLInputElement>(null);
  const [extraFields, setExtraFields] = useState<Record<string, string>>({});

  const completed = items.filter((i) => i.completed).length;
  const categoryLimitReached = categoryCompleted >= categoryTarget;
  const listLimitReached = items.length >= list.target;
  const percent = list.target ? (completed / list.target) * 100 : 0;
  const status = paceStatus(completed, list.target, yf);
  const remaining = Math.max(list.target - completed, 0);
  const perMonth = Math.ceil(perMonthNeeded(remaining, daysRemaining));
  console.log({
  completed,
  target: list.target,
  status,
});

  // Celebrate list 100%
  const prevPct = useRef<number | null>(null);
  useEffect(() => {
    if (prevPct.current !== null && prevPct.current < 100 && percent >= 100) {
      fireCelebrate({ intensity: "list" });
    }
    prevPct.current = percent;
  }, [percent]);

  useEffect(() => {
    if (defaultOpen) inputRef.current?.focus();
  }, [defaultOpen]);

  async function addOne(completed = false) {
  const t = addTitle.trim();
  if (!t) return;

  if (items.length >= list.target) {
    alert(
      "You've reached this list's limit.\n\nIncrease the list target if you'd like to add more."
    );
    return;
  }

  await createItem.mutateAsync({
  list_id: list.id,
  title: t,
  subtitle: JSON.stringify(extraFields),
  completed,
  completed_at: completed
    ? addDate || new Date().toISOString().slice(0, 10)
    : null,
});

  setAddTitle("");
  setExtraFields({});
  onOpen();
  inputRef.current?.focus();
}

 return (
  <div className="py-3" onClick={onOpen}>
      <div className="flex items-start justify-between gap-3">
        {editingList ? (
          <div className="flex flex-1 flex-wrap gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 min-w-0 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white outline-none"
            />
            <input
              type="number"
              min={1}
              value={target}
              onChange={(e) => setTarget(Math.max(1, Number(e.target.value) || 1))}
              className="w-12 rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 text-right text-sm tabular-nums text-white outline-none"
            />
            <button
              onClick={async () => {
                await updateList.mutateAsync({ id: list.id, patch: { title, target } });
                setEditingList(false);
              }}
              className="rounded-lg bg-white/15 px-3 py-1.5 text-white transition hover:bg-white/25"
            >
              <Check size={14} />
            </button>
            <button
              onClick={() => {
                setTitle(list.title);
                setTarget(list.target);
                setEditingList(false);
              }}
              className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/5 text-white/50 transition hover:bg-white/10 hover:text-white"
            >
              <X size={14} />
            </button>
            <button
  onClick={async () => {
    if (confirm(`Delete list "${list.title}"?`)) {
      await deleteList.mutateAsync(list.id);
    }
  }}
className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
aria-label="Delete list"
>
  <Trash2 size={14} />
</button>
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditingList(true);
              }}
              className="w-full text-left"
            >
              <h3 className="font-display truncate text-[17px] leading-tight tracking-tight text-white">
  {list.title}
</h3>
            </button>
            <div className="mt-0.5 text-[11px] text-white/65">
              <span className="tabular-nums">{completed} / {list.target}</span>
              <span className="mx-1.5">·</span>
              <span className="uppercase tracking-[0.08em]">{statusLabel(status)}</span>
            </div>
          </div>
        )}
        {!editingList && (
          <div className="flex items-center gap-1">
            <div className="font-display text-[14px] tabular-nums text-white">
  {Math.round(percent)}%
</div>
            <button
  onClick={(e) => {
    e.stopPropagation();
    setEditingList(true);
  }}
  className="ml-1 rounded-md p-1 text-white/60 transition hover:text-white"
  aria-label="Edit list"
>
  <Pencil size={13} />
</button>
          </div>
        )}
      </div>

      <div className="mt-2.5">
        <ProgressBar percent={percent} status={status} height={4} />
      </div>

      {status !== "completed" && remaining > 0 && daysRemaining > 0 && (
        <p className="mt-1.5 text-[10.5px] text-white/60">
  <span className="tabular-nums text-white/90">{perMonth}</span> per month to stay on track.
        </p>
      )}

      {items.length > 0 && (
        <ul className="mt-2 divide-y divide-white/10">
          {items.map((it) => (
            <ItemRow
              key={it.id}
              title={it.title}
              subtitle={it.subtitle}
              date={it.completed_at}
              completed={it.completed}
              targetReached={completed >= list.target}
              onToggle={() => {
                const now = !it.completed;
                const isFinal = !it.completed && completed + 1 >= list.target && list.target > 0;
                updateItem.mutate({
                  id: it.id,
                  patch: {
                    completed: now,
                    completed_at: now
                      ? it.completed_at ?? new Date().toISOString().slice(0, 10)
                      : null,
                  },
                });
                if (isFinal) fireCelebrate({ intensity: "list" });
              }}
              onRename={(t, subtitle) =>
  updateItem.mutate({
    id: it.id,
    patch: {
      title: t,
      subtitle,
    },
  })
}
onDate={(d) =>
  updateItem.mutate({
    id: it.id,
    patch: {
      completed_at: d || null,
      completed: !!d,
    },
  })
}
onDelete={() => deleteItem.mutate(it.id)}
            />
          ))}
        </ul>
      )}
      {!addingItem ? (
  categoryLimitReached ? (
    <p className="mt-3 text-[11px] leading-5 text-white/45">
      You've reached this category goal.
      Ready for more? Increase your category goal and keep collecting memories.
    </p>
  ) : (
    <div className="mt-3 flex">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setAddingItem(true);
        }}
        className="grid h-[22px] w-[22px] place-items-center rounded-full border border-white/30 text-white/70 transition hover:border-white/50 hover:bg-white/10 hover:text-white"
        aria-label="Add item"
      >
        <Plus size={11} strokeWidth={2.5} />
      </button>
    </div>
  )
) : (
<div
  className="animate-expand mt-3 space-y-2"
  onClick={(e) => e.stopPropagation()}
>
  <input
    ref={inputRef}
    value={addTitle}
    onChange={(e) => setAddTitle(e.target.value)}
    onKeyDown={(e) => {
      if (e.key === "Enter") addOne();
    }}
    placeholder="Item name"
    className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-[13px] text-white placeholder:text-white/40 outline-none"
  />

 {extraConfig.map((field) => (
  <div key={field.key} className="space-y-1">

    <input
      value={extraFields[field.key] ?? ""}
      onChange={(e) =>
        setExtraFields((prev) => ({
          ...prev,
          [field.key]: e.target.value,
        }))
      }
      placeholder={field.label}
      className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-[13px] text-white placeholder:text-white/35 outline-none"
    />
  </div>
))}

  <div className="flex w-full items-center gap-2">
    <input
      type="date"
      value={addDate}
      onChange={(e) => setAddDate(e.target.value)}
      className="w-[120px] rounded-lg border border-white/15 bg-white/10 px-2 py-2 text-[11px] text-white/70 outline-none"
    />

    <button
  onClick={async () => {
    await addOne(false);
    setAddingItem(false);
  }}
  className="rounded-lg bg-white/15 px-4 py-2 text-[13px] font-medium text-white transition hover:bg-white/25"
>
  Add
</button>

<button
  onClick={async () => {
    await addOne(true);
    setAddingItem(false);
  }}
  className="rounded-lg bg-white/15 px-4 py-2 text-[13px] font-medium text-white transition hover:bg-white/25"
>
  Complete
</button>

    <button
      onClick={() => {
        setAddingItem(false);
        setAddTitle("");
      }}
      className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/5 text-white/50 transition hover:bg-white/10 hover:text-white"
aria-label="Cancel"
    >
      <X size={15} />
    </button>
  </div>
</div>
)}
      <span className="hidden">{catKey}:{categoryTarget}</span>
    </div>
  );
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

function ItemRow({
  title,
  subtitle,
  date,
  completed,
  onToggle,
  onRename,
  onDate,
  onDelete,
}: {
  title: string;
  subtitle: string | null;
  date: string | null;
  completed: boolean;
  targetReached: boolean;
  onToggle: () => void;
  onRename: (t: string, subtitle: string) => void;
  onDate: (d: string) => void;
  onDelete: () => void;
}) {
  const [edit, setEdit] = useState(false);
  const wrapperRef = useRef<HTMLLIElement>(null);
  const [editDate, setEditDate] = useState(false);
  const [t, setT] = useState(title);
  const [meta, setMeta] = useState<Record<string, string>>(
  subtitle ? JSON.parse(subtitle) : {}
);
  useEffect(() => setT(title), [title]);

  useEffect(() => {
  setMeta(subtitle ? JSON.parse(subtitle) : {});
}, [subtitle]);

  const metadata = subtitle ? JSON.parse(subtitle) : {};

  return (
  <li
    ref={wrapperRef}
    className="group flex w-full list-none items-start gap-2.5 px-0.5 py-2"
  >
      <button
        onClick={onToggle}
        aria-label="Toggle"
        className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border transition"
        style={{
  backgroundColor: completed ? "rgba(255,255,255,0.18)" : "transparent",
  borderColor: "rgba(255,255,255,0.25)",
}}
      >
        {completed && <Check size={11} className="text-white" strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1 w-full">
        {edit ? (
  <div className="space-y-2">
    <input
      value={t}
      onChange={(e) => setT(e.target.value)}
      onBlur={() => {
        setEdit(false);
        if (t.trim()) {
          onRename(t.trim(), JSON.stringify(meta));
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        if (e.key === "Escape") {
          setT(title);
          setMeta(subtitle ? JSON.parse(subtitle) : {});
          setEdit(false);
        }
      }}
      autoFocus
      className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-[13px] text-white outline-none"
    />

    {Object.entries(meta).map(([key, value]) => (
      <input
        key={key}
        value={value}
        onChange={(e) =>
          setMeta((prev) => ({
            ...prev,
            [key]: e.target.value,
          }))
        }
        className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-[13px] text-white outline-none"
      />
    ))}
  </div>
) : (
          <button
            onClick={() => setEdit(true)}
            className={`block w-full text-left text-[13.5px] leading-snug ${
  completed
    ? "text-white/72"
    : "text-white"
}`}
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            <>
  {title}

  {Object.values(metadata).map((value, index) => (
  <div
    key={index}
    className="mt-0.5 text-[11px] text-white/45"
  >
    {String(value)}
  </div>
))}
</>
          </button>
        )}
        {editDate ? (
          <input
            type="date"
            autoFocus
            value={date ?? ""}
            onChange={(e) => onDate(e.target.value)}
            onBlur={() => setEditDate(false)}
            className="mt-1 rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-[11px] text-white/70 outline-none"
          />
        ) : (
          <button
            onClick={() => setEditDate(true)}
            className="mt-0.5 block text-left text-[11px] tabular-nums text-white/55 transition hover:text-white/80"
          >
            {date && formatDate(date)}
          </button>
        )}
      </div>

      {edit && (
        <button
          onMouseDown={(e) => {
            e.preventDefault();
            onDelete();
          }}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white/50 transition hover:bg-red-500/10 hover:text-red-200"
          aria-label="Delete item"
        >
          <Trash2 size={15} />
        </button>
      )}
    </li>
  );
}