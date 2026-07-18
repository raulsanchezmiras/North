import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CATEGORIES, type CategoryKey } from "@/lib/goals/categories";
import { Medal } from "@/components/goals/Medal";
import { useProfile, useSeedYear, useUpdateProfile } from "@/lib/goals/queries";
import { Toggle } from "@/components/Toggle";

export const Route = createFileRoute("/_authenticated/onboarding")({
  component: Onboarding,
});

type Draft = Record<CategoryKey, { enabled: boolean; target: number }>;

function initialDraft(): Draft {
  return Object.fromEntries(
    CATEGORIES.map((c) => [c.key, { enabled: false, target: 0 }]),
  ) as Draft;
}

function Onboarding() {
  const navigate = useNavigate();
  const { data: profile } = useProfile();
  const seed = useSeedYear();
  const updateProfile = useUpdateProfile();
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState("");
  const [draft, setDraft] = useState<Draft>(initialDraft());

  const year = profile?.active_year ?? new Date().getFullYear();

  async function finish() {
    await seed.mutateAsync({
      year,
      selections: (Object.entries(draft) as [CategoryKey, { enabled: boolean; target: number }][]).map(
        ([key, v]) => ({ key, enabled: v.enabled, target: v.target }),
      ),
    });
    await updateProfile.mutateAsync({
  onboarded: true,
  display_name: displayName.trim(),
});
    navigate({ to: "/" });
  }

  return (
    <div className="aurora-bg grain min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col px-5 pb-10 pt-14">
        <div className="mb-8 flex items-center gap-1">
  {[0, 1, 2, 3].map((s) => (
    <div
      key={s}
      className="h-[3px] flex-1 rounded-full transition"
      style={{
  background: s <= step
    ? "rgba(255,255,255,0.65)"
    : "rgba(255,255,255,0.12)",
}}
    />
  ))}
</div>


        {step === 0 && (
  <div className="animate-fade-up flex flex-1 flex-col justify-center">

    <h1 className="font-display mt-4 text-[24px] leading-tight tracking-tight text-white">
      Let's get to know you.
    </h1>

    <p className="mt-5 text-base text-white/60">
      What should we call you?
    </p>

    <input
      type="text"
      placeholder="Your name"
      value={displayName}
onChange={(e) => setDisplayName(e.target.value)}
      className="mt-10 w-[320px] max-w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-[17px] text-white placeholder:text-white/30 outline-none transition focus:border-white/20 focus:bg-white/10"
    />
  </div>
)}

        {step === 1 && (
          <div className="animate-fade-up flex-1">
            <h2 className="font-display text-[24px] tracking-tight text-white">
  Choose your categories
</h2>

<p className="mt-2 text-sm text-white/60">
  Pick what you want to grow this year.
</p>
            <div className="mt-6 space-y-2">
              {CATEGORIES.map((c) => {
                const v = draft[c.key];
                return (
                  <div
  key={c.key}
  className="flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-3 text-left transition backdrop-blur-sm hover:bg-white/15"
>
  <Medal src={c.medal} alt={c.title} size={44} active={v.enabled} />

  <div className="flex-1 text-sm text-white">
    {c.title}
  </div>

  <Toggle
    on={v.enabled}
    onChange={(enabled) =>
      setDraft({
        ...draft,
        [c.key]: { ...v, enabled },
      })
    }
  />
</div>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-up flex-1">
  <h2 className="font-display text-3xl tracking-tight text-white">
    Set your targets
  </h2>
  <p className="mt-2 text-sm text-white/60">
    How many for the whole year?
  </p>
            <div className="mt-6 space-y-2">
              {CATEGORIES.filter((c) => draft[c.key].enabled).map((c) => (
                <div
                  key={c.key}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-sm"
                >
                  <Medal src={c.medal} alt={c.title} size={44} active />
                  <div className="flex-1 text-sm text-white">{c.title}</div>
                  <input
                    type="number"
                    min={0}
                    value={draft[c.key].target}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        [c.key]: {
                          ...draft[c.key],
                          target: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                    className="w-20 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-right text-sm tabular-nums text-white outline-none placeholder:text-white/40 focus:border-white/30"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-up flex flex-1 flex-col justify-center text-center">
            <h2 className="font-display text-4xl tracking-tight text-white">
  You're set.
</h2>
            <p className="mt-4 text-white/60">
              Complete your goals throughout the year. Your medals will come alive as you make progress.
            </p>
          </div>
        )}

        <div className="mt-8 flex gap-3">
          {step > 0 && (
            <button
  onClick={() => setStep(step - 1)}
  className="flex-1 rounded-2xl border border-white/35 bg-white/0 py-3 text-sm text-white backdrop-blur-sm transition hover:bg-white/15"
>
  Back
</button>
          )}
          {step < 3 ? (
            <button
  onClick={() => setStep(step + 1)}
  disabled={step === 0 && !displayName.trim()}
  className="flex-1 rounded-2xl bg-white/20 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-40"
>
  Continue
</button>
          ) : (
            <button
  onClick={finish}
  disabled={seed.isPending || updateProfile.isPending}
  className="flex-1 rounded-2xl bg-white/20 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/30 disabled:opacity-60"
>
  Enter North
</button>
          )}

        </div>
      </div>
    </div>
  );
}
