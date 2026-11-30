"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldAlert } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export default function AdminLoginPage() {
  const [email, setEmail] = React.useState("admin@grabx.app");
  const [password, setPassword] = React.useState("AdminGrabX2026!Secure");
  const [isLoading, setIsLoading] = React.useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/v1/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        toast({ type: "success", message: "Authenticated successfully!" });
        router.push("/admin");
      } else {
        toast({
          type: "error",
          message: data.error?.message || "Invalid credentials",
        });
      }
    } catch {
      toast({ type: "error", message: "Network error during login" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto py-12">
      <Card className="border border-border/80 shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-2">
            <Lock className="w-6 h-6" />
          </div>
          <CardTitle className="text-xl">Admin Authentication</CardTitle>
          <CardDescription>
            Enter your credentials to access the GrabX operations panel
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Email
              </label>
              <div className="relative mt-1">
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@grabx.app"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Password
              </label>
              <div className="relative mt-1">
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="gradient"
              className="w-full font-bold shadow-md"
              isLoading={isLoading}
            >
              Sign In to Admin
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
