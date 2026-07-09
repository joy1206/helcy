import type { AnalyzeResponse } from "./types";

export const MOCK_ANALYZE_RESPONSE: AnalyzeResponse = {
  flaggedItems: [
    {
      item: "diastolicBp",
      label: "이완기 혈압",
      value: 57,
      unit: "mmHg",
      severity: "reference",
      referenceRangeText: "60-80 mmHg 정상",
      explanation:
        "이완기 혈압이 정상 범위인 60 mmHg보다 약간 낮게 나왔지만, 다른 증상이 동반되지 않는다면 단독으로는 큰 의미가 없는 수준이니 참고만 하시면 됩니다.",
    },
    {
      item: "totalCholesterol",
      label: "총콜레스테롤",
      value: 208,
      unit: "mg/dL",
      severity: "borderline",
      referenceRangeText: "200 mg/dL 미만 정상 / 200-239 경계",
      explanation:
        "총콜레스테롤이 200-239 구간인 경계 수준으로 나타났습니다. 다만 HDL은 59 mg/dL로 정상 범위에 있고, LDL도 127 mg/dL로 정상 범위에 있으며, 중성지방 역시 112 mg/dL로 정상 범위에 있어서 세부 지표들은 양호하게 유지되고 있는 편이니, 전체적인 식습관 관리를 통해 총콜레스테롤 수치를 신경 써주시면 좋겠습니다.",
    },
  ],
  supplements: [
    {
      name: "오메가-3",
      relatedItems: ["totalCholesterol"],
      reasoning: "총콜레스테롤이 경계 구간으로 나타나 콜레스테롤 수치를 관리하는 데 도움을 줄 수 있는 오메가3를 추천드려요.",
      dosage: "하루 1알 (1,000 mg)",
      coupangUrl: "https://www.coupang.com/np/search?q=%EC%98%A4%EB%A9%94%EA%B0%80-3",
    },
  ],
  summary: {
    title: "전반적으로 건강한 편이에요",
    description:
      "대부분의 수치가 정상 범위에 있어 추천 영양제가 적습니다. 식습관과 규칙적인 운동을 유지하시면 현재 건강을 잘 지켜나갈 수 있어요.",
  },
  generatedAt: new Date().toISOString(),
};
