import { NextResponse } from "next/server";
import { getUpcomingEvents } from "@/server/services/eventService";

export const dynamic = "force-dynamic"; // "upcoming" changes with time

export async function GET() {
  try {
    return NextResponse.json(await getUpcomingEvents());
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load events." }, { status: 500 });
  }
}