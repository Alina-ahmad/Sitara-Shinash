import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

/** Creates a login token and stores it in the "token" cookie. */
export async function startSession(userId: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not defined in .env");

  const week = 60 * 60 * 24 * 7;
  const token = jwt.sign({ id: userId }, secret, { expiresIn: week });

  (await cookies()).set("token", token, {
    httpOnly: true, // page JavaScript cannot read it
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: week,
  });
}