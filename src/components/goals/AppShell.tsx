import type { ReactNode } from "react";
import { TopNavigation } from "./TopNavigation";

export function AppShell({ children }: { children: ReactNode }) {
  return (
<div className="aurora-bg grain relative min-h-screen">
      <div className="relative z-10 mx-auto w-full max-w-2xl px-5 pt-4 pb-10 md:px-8 md:pt-6">
        <TopNavigation />
        {children}
      </div>
    </div>
  );
}