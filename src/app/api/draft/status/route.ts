import { draftMode } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Client chrome polls this instead of calling `draftMode()` in the layout (keeps ISR). */
export async function GET() {
  const { isEnabled } = await draftMode();
  return NextResponse.json({ enabled: isEnabled });
}
