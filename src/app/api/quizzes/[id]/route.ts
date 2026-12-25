
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/middleware/getCurrentUser";
import { getQuiz } from "@/server/services/quizService";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Authenticate user
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Not logged in." },
        { status: 401 }
      );
    }

    // Get constellation slug
    const { id } = await params;

    // Check constellation access
    if (!user.unlockedConstellations.includes(id)) {
      return NextResponse.json(
        { error: "This constellation is locked." },
        { status: 403 }
      );
    }

    // Fetch quiz
    const quiz = await getQuiz(id);

    if (!quiz) {
      return NextResponse.json(
        { error: "Quiz not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(quiz, { status: 200 });

  } catch (error) {
    console.error("GET Quiz Error:", error);

    return NextResponse.json(
      { error: "Something went wrong while fetching the quiz." },
      { status: 500 }
    );
  }
}
