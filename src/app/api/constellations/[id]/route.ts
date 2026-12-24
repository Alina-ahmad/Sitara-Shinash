import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/middleware/getCurrentUser";
import { exploreConstellation } from "@/server/services/constellationService";

const QuerySchema = z.object({
  start: z.string().regex(/^\d+$/).optional(),
  min: z.coerce.number().default(-30),
  max: z.coerce.number().default(30),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const { id } = await params;
  if (!user.unlockedConstellations.includes(id)) {
    return NextResponse.json({ error: "This constellation is locked." }, { status: 403 });
  }

  const query = QuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams)
  );
  if (!query.success) {
    return NextResponse.json({ error: "Invalid query." }, { status: 400 });
  }

  const data = await exploreConstellation(id, query.data);
  if (!data) {
    return NextResponse.json({ error: "Constellation not found." }, { status: 404 });
  }
  return NextResponse.json(data);
}
