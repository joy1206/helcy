import { NextRequest, NextResponse } from "next/server";
import { supplementCheckRequestSchema } from "@/lib/validation";
import { classifyHealthInput } from "@/lib/reference-ranges";
import { generateSupplementCheck } from "@/lib/claude";
import type { SupplementCheckResponse } from "@/lib/types";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = supplementCheckRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "입력값이 올바르지 않습니다.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { healthInput, currentSupplements } = parsed.data;
  const classifiedItems = classifyHealthInput(healthInput);

  try {
    const { supplementReview, additionalRecommendations } = await generateSupplementCheck(
      healthInput,
      classifiedItems,
      currentSupplements,
      { age: healthInput.age, gender: healthInput.gender },
    );

    const response: SupplementCheckResponse = {
      supplementReview,
      additionalRecommendations,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("영양제 체크 분석 생성 실패:", err);
    return NextResponse.json({ error: "분석 생성 중 오류가 발생했습니다." }, { status: 500 });
  }
}
