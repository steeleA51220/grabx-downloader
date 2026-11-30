"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, ToggleLeft, ToggleRight, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export default function AdminPlatformsPage() {
  const [platforms, setPlatforms] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const router = useRouter();
  const { toast } = useToast();

  const fetchPlatforms = React.useCallback(async () => {
    try {
      const res = await fetch("/api/v1/platforms");
      const data = await res.json();
      setPlatforms(data);
    } catch {}
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    fetchPlatforms();
  }, [fetchPlatforms]);

  const togglePlatform = async (slug: string, currentEnabled: boolean) => {
    try {
      const res = await fetch(`/api/v1/admin/platforms/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !currentEnabled }),
      });

      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }

      if (res.ok) {
        toast({
          type: "success",
          message: `${slug.toUpperCase()} status updated to ${!currentEnabled ? "ENABLED" : "DISABLED"}`,
        });
        setPlatforms((prev) =>
          prev.map((p) => (p.slug === slug ? { ...p, enabled: !currentEnabled } : p))
        );
      } else {
        toast({ type: "error", message: "Failed to update platform kill-switch" });
      }
    } catch {
      toast({ type: "error", message: "Network error updating platform switch" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs sm:text-sm flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold text-amber-300">Platform Emergency Kill-Switches: </strong>
          Toggling any platform to &quot;Disabled&quot; instantly rejects all new download requests from that platform within &lt; 1s with an UNSUPPORTED_PLATFORM notice.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {platforms.map((p) => (
          <Card key={p.slug} className="p-5 border border-border/80 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-foreground text-base">{p.name}</h4>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-secondary text-muted-foreground uppercase">
                  {p.slug}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                {p.notes || "Standard media extraction"}
              </p>
            </div>

            <Button
              type="button"
              size="sm"
              variant={p.enabled ? "gradient" : "outline"}
              onClick={() => togglePlatform(p.slug, p.enabled)}
              className="gap-2 text-xs font-semibold px-4"
            >
              {p.enabled ? (
                <>
                  <ToggleRight className="w-4 h-4 text-emerald-300" />
                  <span>Enabled</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-4 h-4 text-red-400" />
                  <span>Disabled</span>
                </>
              )}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
