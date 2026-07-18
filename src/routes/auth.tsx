import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/" });
  },
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"landing" | "signin" | "signup">("landing");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      navigate({ to: "/" });
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="aurora-bg grain flex min-h-screen items-center justify-center px-5">
      <div className="relative z-10 w-full max-w-[340px]">
        <div className="mb-14 text-center">
          <p className="text-[10px] uppercase tracking-[0.28em] text-white/35">
  North
</p>
          <h1 className="mt-4 font-display text-[21px] leading-[1.05] tracking-tight text-white">
  {mode === "landing" ? (
    <>
      Build the collection of
      <br />
      experiences that define you.
    </>
  ) : mode === "signin" ? (
    "Welcome back."
  ) : (
    "Create your account."
  )}
</h1>
<p className="mx-auto mt-5 max-w-[290px] text-[15px] leading-6 text-white/55">
  Collect the books you read, the films you watch, the journeys you take and the moments that shape your year.
</p>
        </div>
       {mode === "landing" && (
  <div className="mt-4 flex justify-center">
  <button
    onClick={() => setMode("signup")}
    className="inline-flex self-center rounded-xl border border-white/10 bg-white/5 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
  >
    Get Started
  </button>
</div>
)}
        {mode !== "landing" && (
          
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="text-[11px] uppercase tracking-[0.14em] text-white/85">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-white/20 focus:bg-white/10"
              placeholder=""
              autoComplete="email"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-[0.14em] text-white/85">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-white/20 focus:bg-white/10"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
            />
          </div>
          {err && <p className="text-xs text-[color:var(--accent-red)]">{err}</p>}

<div className="mt-2 flex justify-center">
  <button
    type="submit"
    disabled={loading}
    className="rounded-xl border border-white/10 bg-white/5 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
  >
    {loading ? "…" : mode === "signin" ? "Sign in" : "Create account"}
  </button>
</div>
        </form>
        )}
        {mode === "landing" ? (
  <p className="mt-8 text-center text-sm text-white/45">
    Already have an account?{" "}
    <span
      onClick={() => setMode("signin")}
      className="cursor-pointer text-white transition hover:opacity-70"
    >
      → Sign in
    </span>
  </p>
) : (
  <p className="mt-6 text-center text-sm text-white/45">
    <span
      onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
      className="cursor-pointer transition hover:text-white"
    >
      {mode === "signin"
        ? "New here? Create account →"
        : "Already have an account? Sign in →"}
    </span>
  </p>
)}
      </div>
    </div>
  );
}

