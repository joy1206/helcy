import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type { ClassifiedItem, FlaggedItem, Gender, HealthInput, HealthItemKey, SupplementRecommendation } from "./types";

function buildCoupangSearchUrl(supplementName: string): string {
  return `https://www.coupang.com/np/search?q=${encodeURIComponent(supplementName)}`;
}

const HEALTH_ITEM_KEYS = [
  "bmi",
  "waistCm",
  "systolicBp",
  "diastolicBp",
  "hemoglobin",
  "fastingGlucose",
  "ast",
  "alt",
  "ggt",
  "serumCreatinine",
  "egfr",
  "totalCholesterol",
  "hdl",
  "ldl",
  "triglycerides",
  "boneDensity",
] as const satisfies readonly HealthItemKey[];

const analysisOutputSchema = z.object({
  itemExplanations: z.array(
    z.object({
      item: z.enum(HEALTH_ITEM_KEYS),
      whyItMatters: z.string(),
    }),
  ),
  supplements: z.array(
    z.object({
      name: z.string(),
      relatedItems: z.array(z.enum(HEALTH_ITEM_KEYS)),
      reason: z.string(),
      dosage: z.string(),
    }),
  ),
  summary: z.object({
    title: z.string(),
    description: z.string(),
  }),
});

const client = new Anthropic();

const SYSTEM_PROMPT = `당신은 영양 전문가입니다.
전달된 건강검진 데이터와 이미 판정이 끝난 이상 항목(참고/경계/주의)을 바탕으로 설명과 영양제를 추천해주세요.
각 항목의 판정(참고/경계/주의)은 이미 완료된 상태이니 다시 판단하거나 바꾸지 마세요.

[표현 규칙]
- 정상 범위인 다른 항목을 언급할 때는 "정상"이라는 단어를 반드시 포함하세요.
- 실제보다 과장된 표현(예: "매우 좋다", "이상적이다", "충분히 높아서 좋다" 등)은 사용하지 마세요.
- 자연스러운 문장으로 풀어 쓰고, 여러 항목을 나열할 때 딱딱하게 수치만 늘어놓지 마세요.

[whyItMatters 작성 규칙]
- 50대도 이해하기 쉬운 일상적인 언어로, 해당 수치가 신체에 어떤 영향을 미치는지 설명하세요.
- 필요하다면 함께 전달된 다른 정상 수치를 자연스럽게 언급해 안심시키는 문장을 포함하세요.

[영양제 추천 개수 규칙]
- 이상 항목이 0개면 건강 유지를 위한 일반 영양제 1개만 추천하세요.
- 1~3개면 이상 항목 개수 이하로 추천하세요 (최소 1개).
- 4개 이상이면 가장 중요한 영양제 3개까지만 추천하세요.
- 하나의 영양제가 여러 이상 항목을 동시에 해결할 수 있다면 우선적으로 추천해 추천 개수를 최소화하세요.

[추천 작성 규칙]
- relatedItems에는 관련된 이상 항목의 item 값을 배열로 작성하세요.
- reason은 "어떤 수치 관리에 도움이 되는지 + 영양제의 효과"를 자연스러운 한 문장으로 작성하세요.
- dosage는 "하루 N알 (Nmg 또는 NIU)" 형식으로 작성하세요.

[summary 작성 규칙]
- title은 짧은 제목 한 줄로 작성하세요.
- description은 2문장 이내로 간결하게 작성하세요.
- description에 "의학적 진단이 아니다" 같은 안내 문구는 포함하지 마세요. 화면에 이미 별도로 표시됩니다.

이 모든 내용은 의학적 진단이나 처방이 아닌 일반적인 정보 제공임을 항상 전제하세요.`;

const NO_CONCERNS_SUMMARY = {
  title: "전반적으로 건강한 편이에요",
  description: "입력하신 수치가 모두 정상 범위 안에 있어요. 지금의 생활 습관을 잘 유지해보세요.",
};

export interface AnalysisGeneration {
  flaggedItems: FlaggedItem[];
  supplements: SupplementRecommendation[];
  summary: { title: string; description: string };
}

export async function generateAnalysis(
  healthInput: HealthInput,
  classifiedItems: ClassifiedItem[],
  context: { age: number; gender: Gender },
): Promise<AnalysisGeneration> {
  if (classifiedItems.length === 0) {
    const response = await client.messages.parse({
      model: "claude-sonnet-5",
      max_tokens: 1024,
      thinking: { type: "disabled" },
      output_config: {
        format: zodOutputFormat(z.object({ supplement: z.object({ name: z.string(), reason: z.string(), dosage: z.string() }) })),
        effort: "low",
      },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content:
            `사용자 나이: ${context.age}세, 성별: ${context.gender === "male" ? "남성" : "여성"}\n\n` +
            `[건강검진 전체 데이터]\n${JSON.stringify(healthInput)}\n\n` +
            `이상 항목은 없습니다. 건강 유지를 위한 일반 영양제 1개만 추천해주세요.`,
        },
      ],
    });

    const parsed = response.parsed_output;
    if (!parsed) throw new Error("Claude가 구조화된 응답을 반환하지 않았습니다.");

    return {
      flaggedItems: [],
      supplements: [
        {
          name: parsed.supplement.name,
          relatedItems: [],
          reasoning: parsed.supplement.reason,
          dosage: parsed.supplement.dosage,
          coupangUrl: buildCoupangSearchUrl(parsed.supplement.name),
        },
      ],
      summary: NO_CONCERNS_SUMMARY,
    };
  }

  const response = await client.messages.parse({
    model: "claude-sonnet-5",
    max_tokens: 4096,
    thinking: { type: "disabled" },
    output_config: {
      format: zodOutputFormat(analysisOutputSchema),
      effort: "low",
    },
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content:
          `사용자 나이: ${context.age}세, 성별: ${context.gender === "male" ? "남성" : "여성"}\n\n` +
          `[건강검진 전체 데이터]\n${JSON.stringify(healthInput)}\n\n` +
          `[이미 분류된 이상 항목]\n${JSON.stringify(classifiedItems, null, 2)}`,
      },
    ],
  });

  const parsed = response.parsed_output;
  if (!parsed) {
    throw new Error("Claude가 구조화된 응답을 반환하지 않았습니다.");
  }

  const explanationByItem = new Map(parsed.itemExplanations.map((e) => [e.item, e.whyItMatters]));

  const flaggedItems: FlaggedItem[] = classifiedItems.map((item) => ({
    ...item,
    explanation: explanationByItem.get(item.item) ?? "",
  }));

  const supplements: SupplementRecommendation[] = parsed.supplements.map((s) => ({
    name: s.name,
    relatedItems: s.relatedItems as HealthItemKey[],
    reasoning: s.reason,
    dosage: s.dosage,
    coupangUrl: buildCoupangSearchUrl(s.name),
  }));

  return { flaggedItems, supplements, summary: parsed.summary };
}
