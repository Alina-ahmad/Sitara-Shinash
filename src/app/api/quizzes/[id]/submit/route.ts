import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/middleware/getCurrentUser";
import { submitQuiz } from "@/server/services/quizService";

const Body = z.object({
  answers: z.array(z.number().int().min(0)).max(50),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in." }, { status: 401 });
    }

    const { id } = await params;
    if (!user.unlockedConstellations.includes(id)) {
      return NextResponse.json({ error: "This constellation is locked." }, { status: 403 });
    }

    // A broken JSON body becomes null, which Zod rejects.
    const body = Body.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ error: "Invalid answers." }, { status: 400 });
    }

    const result = await submitQuiz(user._id, id, body.data.answers);
    if (!result) {
      return NextResponse.json({ error: "Could not grade this quiz." }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Submit Quiz Error:", error);
    return NextResponse.json(
      { error: "Something went wrong while submitting the quiz." },
      { status: 500 }
    );
  }
}