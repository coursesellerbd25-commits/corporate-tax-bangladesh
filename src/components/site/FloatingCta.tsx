
import { Link, useLocation } from "@tanstack/react-router";
import { MessageSquareText } from "lucide-react";
import { useAdminOnlineStatus } from "@/lib/use-admin-online-status";

export function FloatingCta() {
  const { pathname } = useLocation();
  const isAdminOnline = useAdminOnlineStatus();

  if (pathname.startsWith("/consultation")) return null;

  return (
    <Link
      to="/consultation"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-navy-deep shadow-lg transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
    >
      <MessageSquareText className="h-4 w-4" aria-hidden />

      <span>Get a consultation</span>

      <span className="mx-0.5 h-4 w-px bg-navy-deep/20" />

      <span className="inline-flex items-center gap-1.5 text-xs">
        <span
          className={`h-2 w-2 rounded-full ${
            isAdminOnline ? "bg-green-600" : "bg-slate-500"
          }`}
        />
        {isAdminOnline ? "Online" : "Offline"}
      </span>
    </Link>
  );
}
