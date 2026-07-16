import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type {
  ClassifiedItem,
  CurrentSupplementEntry,
  FlaggedItem,
  Gender,
  HealthInput,
  HealthItemKey,
  SupplementCheckRecommendation,
  SupplementRecommendation,
  SupplementReviewItem,
  SupplementReviewStatus,
} from "./types";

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

const SUPPLEMENT_REVIEW_STATUSES = [
  "적합",
  "주의",
  "불필요",
  "용량과다",
  "용량부족",
  "참고",
] as const satisfies readonly SupplementReviewStatus[];

const supplementCheckOutputSchema = z.object({
  supplementReview: z.array(
    z.object({
      name: z.string(),
      estimatedDosagePerPill: z.string(),
      dailyIntake: z.string(),
      status: z.enum(SUPPLEMENT_REVIEW_STATUSES),
      comment: z.string(),
      recommendation: z.string(),
    }),
  ),
  additionalRecommendations: z.array(
    z.object({
      name: z.string(),
      reason: z.string(),
      dosage: z.string(),
    }),
  ),
});

const SUPPLEMENT_CHECK_SYSTEM_PROMPT = `당신은 영양 전문가입니다.
전달된 건강검진 데이터와 이미 판정이 끝난 이상 항목(참고/경계/주의)을 바탕으로, 사용자가 현재 복용 중인 영양제를 평가해주세요.
각 항목의 판정(참고/경계/주의)은 이미 완료된 상태이니 다시 판단하거나 바꾸지 마세요.

[말투 규칙]
- 대상 독자는 50대 여성입니다. 보고서처럼 격식 차리지 말고, 친근하면서도 자신감 있게 설명하세요.
- "~것으로 보입니다", "~수 있습니다", "~고려해볼 수 있습니다" 같은 애매한 표현을 문장마다 반복하지 마세요. 판단이 섰으면 명확하게 말하세요.
- 가능하면 구체적인 수치를 근거로 드세요 (예: "실제 함량 120mg은 임상적 권장량 800~1,200mg에 크게 못 미쳐요"). 막연한 설명보다 숫자 비교가 훨씬 설득력 있어요.
- 전문 용어는 반드시 쉬운 말로 풀어서 설명하세요. 예: "EPA+DHA" → "오메가3의 주요 성분", "임상적 권장량" → "전문가들이 권장하는 양".

[표현 규칙]
- 정상 범위인 다른 항목을 언급할 때는 "정상"이라는 단어를 반드시 포함하세요.
- 실제보다 과장된 표현(예: "높다", "낮다", "좋다", "양호하다" 등)은 사용하지 마세요.
- 자연스러운 문장으로 풀어 쓰세요.

[건강검진으로 확인할 수 없는 영양제 처리]
- 관절, 피부, 면역, 수면, 소화, 눈 건강처럼 이번 건강검진 항목(혈액검사, 골밀도)에 해당하는 지표가 아예 없는 목적의 영양제는 "불필요"로 판단하지 마세요. "데이터가 없음"과 "필요 없음"은 다릅니다.
- 이런 경우 status는 "참고"로 설정하세요. comment는 "근거 부족", "연관이 없다" 식으로 뭉뚱그리지 말고, 사용자의 나이·성별·체형(BMI 등)을 근거로 한 구체적인 일반 인사이트를 담으세요. 예: "53세 여성은 폐경 이후 골밀도가 감소하는 시기라 이 영양제가 도움될 수 있어요."
- recommendation은 빈 문자열로 두세요.
- 복용 중단이나 재검토를 권유하는 표현은 쓰지 마세요. 사용자가 실제 증상 개선을 체감하고 복용 중일 수 있다는 걸 존중하세요.

[성분별 고정 기준값]
- 오메가3(EPA+DHA)가 콜레스테롤·중성지방 관리 목적으로 평가될 때는 반드시 "하루 1,000mg 이상"을 기준으로 판단하세요. 이 숫자는 항상 동일하게 적용하고, 다른 값을 임의로 떠올려 쓰지 마세요.

[현재 복용 중인 영양제 평가 규칙]
- 각 영양제마다 사용자가 입력한 하루 복용량(frequency)과 1알당 용량(perPillAmount)을 우선 사용하세요.
- perPillAmount가 없는 경우, 제품명을 기반으로 일반적인 1알 용량을 추정해서 estimatedDosagePerPill에 작성하세요.
- 건강검진 수치와 직접 관련된 영양제는 복용량이 적절한지, 과다한지, 부족한지 판단하고 status를 "적합"/"주의"/"불필요"/"용량과다"/"용량부족" 중 하나로 정하세요. 건강검진 항목과 관련이 없는 목적의 영양제는 위 규칙대로 "참고"로 정하세요.
- comment는 판단 근거만 2문장 이내로 간결하게 작성하세요. 제안이나 대안은 comment에 쓰지 말고 recommendation에만 쓰세요.
- 적합하거나 참고인 경우를 제외하고, recommendation에 권장 복용량이나 대안을 작성하세요.

[추가 추천 규칙]
- 현재 먹는 영양제로 커버되지 않는 이상 항목이 있고, 꼭 필요하다고 판단될 때만 추천하세요. 충분하다면 추천하지 않아도 됩니다.
- 최대 2개까지만 추천하세요.
- reason은 어떤 수치가 왜 부족한지 자연스러운 한 문장으로 작성하세요.
- dosage는 "하루 N알 (Nmg 또는 NIU)" 형식으로 작성하세요.
- 잘 알려진 영양제 위주로 추천하세요.

이 모든 내용은 의학적 진단이나 처방이 아닌 일반적인 정보 제공임을 항상 전제하세요.`;

function describeDailyIntake(entry: CurrentSupplementEntry): string {
  if (entry.dosageOption === "custom") return entry.customDosage;
  if (entry.dosageOption) return `하루 ${entry.dosageOption}알`;
  return "";
}

export interface SupplementCheckGeneration {
  supplementReview: SupplementReviewItem[];
  additionalRecommendations: SupplementCheckRecommendation[];
}

export async function generateSupplementCheck(
  healthInput: HealthInput,
  classifiedItems: ClassifiedItem[],
  currentSupplements: CurrentSupplementEntry[],
  context: { age: number; gender: Gender },
): Promise<SupplementCheckGeneration> {
  const supplementsForPrompt = currentSupplements.map((entry) => ({
    name: entry.name,
    frequency: describeDailyIntake(entry),
    perPillAmount: entry.perPillAmount.trim() === "" ? null : entry.perPillAmount,
  }));

  const response = await client.messages.parse({
    model: "claude-sonnet-5",
    max_tokens: 4096,
    thinking: { type: "adaptive" },
    output_config: {
      format: zodOutputFormat(supplementCheckOutputSchema),
      effort: "medium",
    },
    system: SUPPLEMENT_CHECK_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content:
          `사용자 나이: ${context.age}세, 성별: ${context.gender === "male" ? "남성" : "여성"}\n\n` +
          `[건강검진 전체 데이터]\n${JSON.stringify(healthInput)}\n\n` +
          `[이미 분류된 이상 항목]\n${JSON.stringify(classifiedItems, null, 2)}\n\n` +
          `[현재 복용 중인 영양제]\n${JSON.stringify(supplementsForPrompt, null, 2)}`,
      },
    ],
  });

  const parsed = response.parsed_output;
  if (!parsed) {
    throw new Error("Claude가 구조화된 응답을 반환하지 않았습니다.");
  }

  return {
    supplementReview: parsed.supplementReview,
    additionalRecommendations: parsed.additionalRecommendations.map((r) => ({
      name: r.name,
      reason: r.reason,
      dosage: r.dosage,
      coupangUrl: buildCoupangSearchUrl(r.name),
    })),
  };
}
