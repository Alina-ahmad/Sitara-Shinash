import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/middleware/getCurrentUser";
import { getCommunity } from "@/server/services/communityService";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  return NextResponse.json(await getCommunity(user._id));
}