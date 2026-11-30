"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, ExternalLink, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminFeedbackPage() {
  const [feedback, setFeedback] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const router = useRouter();

  React.useEffect(() => {
    fetch("/api/v1/admin/feedback")
      .then((res) => {
        if (res.status === 401) {
          router.push("/admin/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) setFeedback(data);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [router]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-foreground text-sm sm:text-base">
          User Reported Broken Links & Quality Issues
        </h3>
        <span className="text-xs text-muted-foreground">{feedback.length} reports</span>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {feedback.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted-foreground border-dashed">
            {isLoading ? "Loading reports…" : "No user issues reported yet. All extractors running smoothly."}
          </Card>
        ) : (
          feedback.map((item) => (
            <Card key={item.id} className="p-4 border border-border/80 space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-mono text-indigo-400 break-all">
                    {item.url}
                  </span>
                  <p className="text-sm text-foreground font-medium">{item.issue}</p>
                </div>
                <div className="text-[10px] text-muted-foreground shrink-0">
                  {new Date(item.createdAt).toLocaleDateString()}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
