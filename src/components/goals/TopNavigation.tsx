import { Link, useRouterState } from "@tanstack/react-router";
import { Settings } from "lucide-react";

export function TopNavigation() {
  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });

  const home =
    pathname === "/" || pathname.startsWith("/category");
  const weekly = pathname.startsWith("/weekly");
  const year = pathname.startsWith("/journey");
  const settings = pathname.startsWith("/settings");

  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex gap-6">
        <Link
          to="/"
          className={`text-sm transition ${
            home ? "text-white" : "text-white/45"
          }`}
        >
          Home
        </Link>

        <Link
          to="/weekly"
          className={`text-sm transition ${
            weekly ? "text-white" : "text-white/45"
          }`}
        >
          Weekly
        </Link>

        <Link
          to="/journey"
          className={`text-sm transition ${
            year ? "text-white" : "text-white/45"
          }`}
        >
          My Year
        </Link>
      </div>

      <Link
        to="/settings"
        className={`transition ${
          settings ? "text-white" : "text-white/45"
        }`}
      >
        <Settings size={18} />
      </Link>
    </div>
  );
}