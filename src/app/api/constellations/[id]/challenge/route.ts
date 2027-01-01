import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/middleware/getCurrentUser";
import { getChallenge, checkTrace, checkNames } from "@/server/services/challengeService";

type Context = { params: Promise<{ id: string }> };

const Body = z.union([
  z.object({ lines: z.array(z.tuple([z.number().int(), z.number().int()])).max(200) }),
  z.object({ names: z.record(z.string(), z.string().max(40)) }),
]);

const reply = (data: object | null) =>
  data ? NextResponse.json(data) : NextResponse.json({ error: "Finish the earlier level first." }, { status: 403 });

export async function GET(_request: Request, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  return reply(await getChallenge(user._id, (await params).id));
}

export async function POST(request: Request, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "Invalid answer." }, { status: 400 });

  const { id } = await params;
  return reply("lines" in body.data
    ? await checkTrace(user._id, id, body.data.lines)
    : await checkNames(user._id, id, body.data.names));
}