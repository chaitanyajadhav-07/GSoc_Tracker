"use client";

import * as React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProtectedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-xl border border-red-500/30 bg-[var(--card)] p-6 text-center space-y-3">
        <AlertTriangle className="h-8 w-8 text-red-500 mx-auto" />
        <h2 className="text-base font-semibold">Something went wrong</h2>
        <p className="text-xs text-[var(--muted-foreground)]">
          {error.message || "Unable to load your GSoC 2027 preparation workspace."}
        </p>
        <Button onClick={reset} size="sm" variant="outline">
          <RotateCcw className="h-3.5 w-3.5" />
          Try Again
        </Button>
      </div>
    </div>
  );
}
