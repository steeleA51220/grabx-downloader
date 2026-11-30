"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertOctagon, Activity, Clock, ShieldAlert, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface MetricsData {
  totals: {
    totalJobs: number;
    readyJobs: number;
    failedJobs: number;
    successRate: string;
    blockedAttempts: number;
    p95LatencySeconds: number;
  };
  platforms: Array<{
    slug: string;
    name: string;
    enabled: boolean;
    totalJobs: number;
    successCount: number;
    successRate: string;
  }>;
}

export default function AdminMetricsPage() {
  const [data, setData] = React.useState<MetricsData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const router = useRouter();

  React.useEffect(() => {
    fetch("/api/v1/admin/metrics")
      .then((res) => {
        if (res.status === 401) {
          router.push("/admin/login");
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (json) setData(json);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [router]);

  if (isLoading) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground animate-pulse">
        Loading system telemetry…
      </div>
    );
  }

  const totals = data?.totals || {
    totalJobs: 0,
    readyJobs: 0,
    failedJobs: 0,
    successRate: "100%",
    blockedAttempts: 0,
    p95LatencySeconds: 0,
  };

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 border border-border/80">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Jobs (24h)</span>
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-foreground">
            {totals.totalJobs}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            {totals.readyJobs} completed successfully
          </div>
        </Card>

        <Card className="p-5 border border-border/80">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Success Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-emerald-400">
            {totals.successRate}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            {totals.failedJobs} failures recorded
          </div>
        </Card>

        <Card className="p-5 border border-border/80">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">P95 Latency</span>
            <Clock className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-foreground">
            {totals.p95LatencySeconds}s
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Extraction & transcode window
          </div>
        </Card>

        <Card className="p-5 border border-border/80">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Blocked Rate Limits</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-amber-400">
            {totals.blockedAttempts}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Filtered abuse / scraping requests
          </div>
        </Card>
      </div>

      {/* Platform Performance Table */}
      <Card className="overflow-hidden border border-border/80">
        <div className="p-5 border-b border-border/60 flex items-center justify-between">
          <h3 className="font-bold text-foreground text-sm sm:text-base">
            Extractor Health & Success Rate by Platform
          </h3>
          <span className="text-xs text-muted-foreground">Real-time stats</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-secondary/50 text-muted-foreground uppercase text-[10px] font-bold border-b border-border/50">
              <tr>
                <th className="px-5 py-3">Platform</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">24h Jobs</th>
                <th className="px-5 py-3">Completed</th>
                <th className="px-5 py-3">Success Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {(data?.platforms || []).map((p) => (
                <tr key={p.slug} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-5 py-3.5 font-bold text-foreground">
                    {p.name}
                  </td>
                  <td className="px-5 py-3.5">
                    {p.enabled ? (
                      <Badge variant="success">Operational</Badge>
                    ) : (
                      <Badge variant="destructive">Disabled (Kill-switch)</Badge>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-foreground">{p.totalJobs}</td>
                  <td className="px-5 py-3.5 text-foreground">{p.successCount}</td>
                  <td className="px-5 py-3.5">
                    <span className="font-bold text-indigo-400">{p.successRate}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
