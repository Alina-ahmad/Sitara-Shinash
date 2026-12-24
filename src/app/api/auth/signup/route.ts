import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import db from "@/server/config/db";
import User from "@/server/models/User";
import { startSession } from "@/server/middleware/auth";

const SignupSchema = z.object({
  name: z.string().trim().min(2).max(50),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(8).max(72), // bcrypt ignores anything past 72 bytes
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const input = SignupSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json(
      { error: "Enter a name, a valid email and a password of 8 to 72 characters." },
      { status: 400 }
    );
  }

  try {
    await db();
    const { name, email, password } = input.data;
    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
    });
    await startSession(user._id.toString());
    return NextResponse.json({ name: user.name, email: user.email }, { status: 201 });
  } catch (error) {
    // 11000 = MongoDB duplicate key (the email is unique)
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "Email is already registered." }, { status: 409 });
    }
    console.error(error);
    return NextResponse.json({ error: "Signup failed." }, { status: 500 });
  }
}