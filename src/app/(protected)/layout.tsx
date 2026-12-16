import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { loadWorkspaceSnapshot } from "@/lib/server/workspace-data";
import { WorkspaceProvider } from "@/components/providers/workspace-provider";
import { AppShell } from "@/components/layout/app-shell";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    redirect("/setup");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const snapshot = await loadWorkspaceSnapshot(supabase, user);

  return (
    <WorkspaceProvider initialSnapshot={snapshot}>
      <AppShell userEmail={user.email ?? "Developer"}>{children}</AppShell>
    </WorkspaceProvider>
  );
}
