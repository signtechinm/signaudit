import { NextResponse } from "next/server";

import { runReminderAutomation } from "@/lib/automation";

export async function POST(request: Request) {
  const configuredSecret = process.env.AUTOMATION_SECRET;

  if (configuredSecret) {
    const providedSecret = request.headers.get("x-automation-secret");

    if (providedSecret !== configuredSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "AUTOMATION_SECRET is required in production." },
      { status: 401 },
    );
  }

  const result = await runReminderAutomation();

  return NextResponse.json(result);
}
