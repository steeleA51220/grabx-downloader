import Link from "next/link";
import { BarChart3, Database, ToggleLeft, MessageSquareQuote, Shield } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 mb-8 border-b border-border/60 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">GrabX Admin Control</h1>
            <p className="text-xs text-muted-foreground">System metrics, platform kill-switches, and job telemetry</p>
          </div>
        </div>

        <nav className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1">
          <Link
            href="/admin"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-secondary transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Metrics</span>
          </Link>
          <Link
            href="/admin/jobs"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-secondary transition-colors"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Jobs</span>
          </Link>
          <Link
            href="/admin/platforms"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-secondary transition-colors"
          >
            <ToggleLeft className="w-3.5 h-3.5" />
            <span>Platforms</span>
          </Link>
          <Link
            href="/admin/feedback"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-secondary transition-colors"
          >
            <MessageSquareQuote className="w-3.5 h-3.5" />
            <span>Feedback</span>
          </Link>
        </nav>
      </div>

      {children}
    </div>
  );
}
