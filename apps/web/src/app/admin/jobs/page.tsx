"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Filter, Eye, AlertCircle, CheckCircle, RefreshCcw, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatBytes } from "@/lib/utils";

export default function AdminJobsPage() {
  const [jobs, setJobs] = React.useState<any[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [platformFilter, setPlatformFilter] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [selectedJob, setSelectedJob] = React.useState<any | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const router = useRouter();

  const fetchJobs = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const q = new URLSearchParams({
        page: String(page),
        ...(platformFilter ? { platform: platformFilter } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      });

      const res = await fetch(`/api/v1/admin/jobs?${q.toString()}`);
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      setJobs(data.jobs || []);
      setTotal(data.total || 0);
    } catch {}
    setIsLoading(false);
  }, [page, platformFilter, statusFilter, router]);

  React.useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return (
    <div className="space-y-6">
      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-card border border-border/80">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={platformFilter}
            onChange={(e) => {
              setPlatformFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-lg bg-secondary/80 border border-border text-xs text-foreground outline-none"
          >
            <option value="">All Platforms</option>
            <option value="youtube">YouTube</option>
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
            <option value="pinterest">Pinterest</option>
            <option value="x">X / Twitter</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-lg bg-secondary/80 border border-border text-xs text-foreground outline-none"
          >
            <option value="">All Statuses</option>
            <option value="ready">Ready</option>
            <option value="failed">Failed</option>
            <option value="downloading">Downloading</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        <Button size="sm" variant="outline" onClick={fetchJobs} className="text-xs gap-1.5">
          <RefreshCcw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Jobs Table */}
      <Card className="overflow-hidden border border-border/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-secondary/50 text-muted-foreground uppercase text-[10px] font-bold border-b border-border/50">
              <tr>
                <th className="px-5 py-3">ID / Time</th>
                <th className="px-5 py-3">Platform</th>
                <th className="px-5 py-3">Source URL</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Size / Format</th>
                <th className="px-5 py-3 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted-foreground">
                    {isLoading ? "Loading jobs…" : "No jobs found for selected criteria."}
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr
                    key={job.id}
                    onClick={() => setSelectedJob(job)}
                    className="hover:bg-secondary/40 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="font-mono text-xs text-foreground truncate max-w-[100px]">
                        {job.id.slice(0, 8)}…
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {new Date(job.createdAt).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="px-5 py-3 font-semibold text-foreground">
                      {job.platform?.name || "Generic"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground truncate max-w-xs font-mono text-xs">
                      {job.sourceUrl}
                    </td>
                    <td className="px-5 py-3">
                      {job.status === "ready" && <Badge variant="success">ready</Badge>}
                      {job.status === "failed" && <Badge variant="destructive">failed</Badge>}
                      {job.status === "expired" && <Badge variant="secondary">expired</Badge>}
                      {!["ready", "failed", "expired"].includes(job.status) && (
                        <Badge variant="default">{job.status}</Badge>
                      )}
                    </td>
                    <td className="px-5 py-3 text-xs">
                      <span className="font-bold uppercase text-foreground">{job.container}</span>
                      {job.sizeBytes && <span> • {formatBytes(job.sizeBytes)}</span>}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Job Detail Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-card border border-border p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-bold text-foreground text-base">Job Telemetry Details</h3>
              <button
                onClick={() => setSelectedJob(null)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div>
                <span className="text-muted-foreground block font-sans font-semibold uppercase text-[10px]">
                  Job ID
                </span>
                <span className="text-foreground">{selectedJob.id}</span>
              </div>

              <div>
                <span className="text-muted-foreground block font-sans font-semibold uppercase text-[10px]">
                  Source URL
                </span>
                <span className="text-foreground break-all">{selectedJob.sourceUrl}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-muted-foreground block font-sans font-semibold uppercase text-[10px]">
                    Status
                  </span>
                  <span className="text-foreground font-bold">{selectedJob.status}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block font-sans font-semibold uppercase text-[10px]">
                    Resolution / Container
                  </span>
                  <span className="text-foreground">
                    {selectedJob.resolution || "N/A"} / {selectedJob.container}
                  </span>
                </div>
              </div>

              {selectedJob.errorCode && (
                <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200">
                  <span className="font-sans font-semibold uppercase text-[10px] block text-red-400">
                    Failure Error Code
                  </span>
                  <p className="mt-1">{selectedJob.errorCode}</p>
                </div>
              )}

              {selectedJob.storageKey && (
                <div>
                  <span className="text-muted-foreground block font-sans font-semibold uppercase text-[10px]">
                    S3 Storage Key
                  </span>
                  <span className="text-foreground break-all">{selectedJob.storageKey}</span>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <Button size="sm" variant="secondary" onClick={() => setSelectedJob(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
