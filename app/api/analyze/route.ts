import { NextRequest, NextResponse } from "next/server";
import { healthInputSchema } from "@/lib/validation";
import { classifyHealthInput } from "@/lib/reference-ranges";
import { generateAnalysis } from "@/lib/claude";
import type { AnalyzeResponse } from "@/lib/types";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = healthInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "입력값이 올바르지 않습니다.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const classifiedItems = classifyHealthInput(parsed.data);

  try {
    const { flaggedItems, supplements, summary } = await generateAnalysis(parsed.data, classifiedItems, {
      age: parsed.data.age,
      gender: parsed.data.gender,
    });

    const response: AnalyzeResponse = {
      flaggedItems,
      supplements,
      summary,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("Claude 분석 생성 실패:", err);
    return NextResponse.json({ error: "분석 생성 중 오류가 발생했습니다." }, { status: 500 });
  }
}
