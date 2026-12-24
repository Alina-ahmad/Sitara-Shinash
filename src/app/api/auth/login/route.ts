import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import db from "@/server/config/db";
import User from "@/server/models/User";
import { startSession } from "@/server/middleware/auth";

const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(72),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const input = LoginSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  }

  try {
    await db();
    // The password is select:false, so ask for it explicitly.
    const user = await User.findOne({ email: input.data.email }).select("+password");
    const ok = user && (await bcrypt.compare(input.data.password, user.password));
    if (!ok) {
      // Same message for both cases, so nobody can test which emails exist.
      return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
    }
    await startSession(user._id.toString());
    return NextResponse.json({ name: user.name, email: user.email });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
