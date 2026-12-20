import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import db from "@/server/config/db";
import User, { IUser } from "@/server/models/User";

// Safe shape to send to the frontend (no password, plain strings)
export type CurrentUser = Omit<IUser, "password" | "lastActiveDate"> & {
  _id: string;
  lastActiveDate?: string;
  createdAt: string;
  updatedAt: string;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };

    await db();

    const user = await User.findById(decoded.id).lean();
    if (!user) return null;

    // password is select:false, so it's never returned here anyway
    return {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      xp: user.xp,
      level: user.level,
      language: user.language,
      unlockedConstellations: user.unlockedConstellations,
      quizResults: user.quizResults,
      achievements: user.achievements,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      lastActiveDate: user.lastActiveDate?.toISOString(),
      createdAt: (user as any).createdAt.toISOString(),
      updatedAt: (user as any).updatedAt.toISOString(),
    };
  } catch {
    return null;
  }
}