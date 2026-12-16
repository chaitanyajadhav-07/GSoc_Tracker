import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedClient } from "@/lib/server/api-helpers";
import { seedPreparationScheduleForUser } from "@/lib/server/workspace-data";

const bodySchema = z.object({
  reset: z.boolean().default(false),
});

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedClient();
  if (errorResponse || !supabase || !user) return errorResponse!;

  try {
    const raw = await request.json().catch(() => ({}));
    const parsed = bodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await seedPreparationScheduleForUser(supabase, user.id, {
      resetExisting: parsed.data.reset,
    });

    return NextResponse.json({
      ok: true,
      reset: parsed.data.reset,
      message: parsed.data.reset
        ? "Schedule reset to the full 89-day GSoC 2027 plan."
        : "Schedule initialized.",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to seed schedule";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
