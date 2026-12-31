import { NextResponse } from "next/server";
import { z } from "zod";
import db from "@/server/config/db";
import User from "@/server/models/User";
import { getCurrentUser } from "@/server/middleware/getCurrentUser";

const Body = z.object({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not logged in." }, { status: 401 });

  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: "Use 3 to 20 letters, numbers or _" }, { status: 400 });
  }

  try {
    await db();
    await User.updateOne({ _id: user._id }, { $set: { username: body.data.username } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const taken = (error as { code?: number }).code === 11000;
    return NextResponse.json(
      { error: taken ? "That username is taken." : "Could not save." },
      { status: taken ? 409 : 500 }
    );
  }
}