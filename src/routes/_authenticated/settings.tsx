import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/goals/AppShell";
import { Medal } from "@/components/goals/Medal";
import { CATEGORIES, type CategoryKey } from "@/lib/goals/categories";
import { supabase } from "@/integrations/supabase/client";
import { Toggle } from "@/components/Toggle";
import {
  useProfile,
  useSeedYear,
  useUpdateProfile,
  useUserCategories,
  useUpdateCategoryTarget,
} from "@/lib/goals/queries";
import {
  LogOut,
  Lock,
  ArrowLeft,
  Pencil,
  ChevronDown,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const navigate = useNavigate();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const year = profile?.active_year ?? new Date().getFullYear();
  const { data: cats = [] } = useUserCategories(year);
  const seed = useSeedYear();
  const updateTarget = useUpdateCategoryTarget();

  const [email, setEmail] = useState<string>("");
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [editingName, setEditingName] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [savingUser, setSavingUser] = useState(false);
  const [userMsg, setUserMsg] = useState<string | null>(null);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pw1, setPw1] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);
  useEffect(() => {
  if (profile?.display_name) setDisplayName(profile.display_name);
}, [profile?.display_name]);

  const enabledMap = new Map(cats.map((c) => [c.category_key, c]));

  async function toggleCategory(key: CategoryKey, enabled: boolean) {
    const existing = enabledMap.get(key);
    const target = existing?.target ?? CATEGORIES.find((c) => c.key === key)!.defaultTarget;
    await seed.mutateAsync({
      year,
      selections: [{ key, enabled, target }],
    });
  }

  async function saveDisplayName() {
    const name = displayName.trim();
    if (!name) return;
    await updateProfile.mutateAsync({ display_name: name });
    setUserMsg("Saved.");
    setTimeout(() => setUserMsg(null), 1500);
  }

  async function changePassword() {
    setPwMsg(null);
    if (pw1.length < 8) {
      setPwMsg("Use at least 8 characters.");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: pw1 });
    if (error) setPwMsg(error.message);
    else {
      setPw1("");
      setPwMsg("Password updated.");
      setTimeout(() => setPwMsg(null), 1800);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  return (
    <AppShell>
      <header className="animate-fade-up flex items-center gap-3 pt-2">
<button
  onClick={() => navigate({ to: "/" })}
  className="p-1 text-white/70 transition hover:text-white"
  aria-label="Back"
>
  <ArrowLeft size={20} />
</button>

  <h1 className="font-display text-[20px] tracking-tight text-white">
  Settings
</h1>
</header>

      {/* Profile */}
      <section className="animate-fade-up mt-7">
        <div className="flex items-center">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
  {editingName ? (
    <input
      autoFocus
      value={displayName}
      onChange={(e) => setDisplayName(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          saveDisplayName();
          setEditingName(false);
        }
        if (e.key === "Escape") {
          setEditingName(false);
        }
      }}
      className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-[15px] text-white outline-none"
    />
  ) : (
    <div className="font-display text-[17px] text-white">
      {profile?.display_name || "You"}
    </div>
  )}

  {!editingName && (
    <button
  onClick={() => setEditingName(true)}
  className="text-white/50 transition hover:text-white"
  aria-label="Edit name"
>
  <Pencil size={14} />
</button>
  )}
</div>
            <div className="mt-0.5 truncate text-[12px] text-white/60">
  {email}
</div>
          </div>
        </div>
        {userMsg && <p className="mt-1 text-[11px] text-white/50">{userMsg}</p>}

<div className="mt-4">
  <button
  onClick={() => setChangingPassword(!changingPassword)}
  className="flex items-center gap-1.5 text-[13px] text-white/60 transition hover:text-white"
>
  <span>Change password</span>

  <ChevronDown
    size={14}
    className={`transition ${changingPassword ? "rotate-180" : ""}`}
  />
</button>

  {changingPassword && (
    <div className="mt-2 flex w-full items-center gap-2">
      <input
        type="password"
        value={pw1}
        onChange={(e) => setPw1(e.target.value)}
        placeholder="New password"
        className="flex-1 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-sm text-white placeholder:text-white/40 outline-none"
      />

      <button
        onClick={changePassword}
        className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
      >
        Update
      </button>
    </div>
  )}

  {pwMsg && (
    <p className="mt-1 text-[11px] text-white/50">
      {pwMsg}
    </p>
  )}
</div>
        {pwMsg && <p className="mt-1 text-[11px] text-white/50">{pwMsg}</p>}
      </section>

      {/* Categories */}
      <section className="animate-fade-up mt-5">
       <div className="mb-2 px-1 text-[11px] uppercase tracking-[0.18em] text-white/60">
  Categories
</div>
        <div className="divide-y divide-white/10">
          {CATEGORIES.map((c) => {
            const cfg = enabledMap.get(c.key);
            const enabled = cfg?.enabled ?? false;
            const target = cfg?.target ?? c.defaultTarget;
            return (
              <div key={c.key} className="flex items-center gap-3 px-4 py-2.5">
                <Medal src={c.medal} alt={c.title} size={34} active forceColor />
                <div className="flex-1 text-[14px] text-white">
  {c.title}
</div>
                <input
                  type="number"
                  min={1}
                  value={target}
                  disabled={!enabled}
                  onChange={(e) => {
                    const t = Math.max(1, Number(e.target.value) || 1);
                    updateTarget.mutate({ year, key: c.key, target: t });
                  }}
                  className="w-14 rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-right text-xs tabular-nums text-white outline-none disabled:opacity-40"
                />
                <Toggle on={enabled} onChange={(v) => toggleCategory(c.key, v)} />
              </div>
            );
          })}
        </div>
      </section>
      <button
  onClick={signOut}
  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-white/50 transition hover:bg-white/10 hover:text-white"
>
  <LogOut size={14} /> Sign out
</button>
<section className="mt-8 text-center">
  <div className="font-display text-[15px] text-white">
    North
  </div>
  <div className="mt-1 text-[11px] text-white/40">
    Version 1.0
  </div>
</section>
    </AppShell>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-3">
      <div className="mb-1 text-[10.5px] uppercase tracking-[0.16em] text-white/50">
        {label}
      </div>
      {children}
    </div>
  );
}
