import { NextResponse } from "next/server";
import db from "@/server/config/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    await db();

    return NextResponse.json({
      success: true,
      message: "SitaraShinash API and MongoDB are working!",
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
      },
      { status: 500 },
    );
  }
}
