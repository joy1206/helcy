import { z } from "zod";

export const boneDensitySchema = z.enum([
  "normal",
  "osteopenia",
  "osteoporosis",
  "not_measured",
]);

export const healthInputSchema = z.object({
  age: z.number().int().min(1).max(120),
  gender: z.enum(["male", "female"]),

  heightCm: z.number().positive().max(250),
  weightKg: z.number().positive().max(300),
  bmi: z.number().positive().max(100),
  waistCm: z.number().positive().max(200),
  systolicBp: z.number().positive().max(300),
  diastolicBp: z.number().positive().max(200),

  hemoglobin: z.number().positive().max(30),
  fastingGlucose: z.number().positive().max(600),
  ast: z.number().positive().max(2000),
  alt: z.number().positive().max(2000),
  ggt: z.number().positive().max(2000),
  serumCreatinine: z.number().positive().max(20),
  egfr: z.number().positive().max(200),
  totalCholesterol: z.number().positive().max(600),
  hdl: z.number().positive().max(200),
  ldl: z.number().positive().max(400),
  triglycerides: z.number().positive().max(2000),

  boneDensity: boneDensitySchema.optional(),
});

export type HealthInputFormValues = z.infer<typeof healthInputSchema>;

export const currentSupplementEntrySchema = z
  .object({
    name: z.string().trim().min(1),
    dosageOption: z.enum(["1", "2", "3", "custom"]),
    customDosage: z.string(),
    perPillAmount: z.string(),
  })
  .refine((entry) => entry.dosageOption !== "custom" || entry.customDosage.trim() !== "", {
    message: "직접입력을 선택한 경우 복용량을 입력해야 합니다.",
    path: ["customDosage"],
  });

export const supplementCheckRequestSchema = z.object({
  healthInput: healthInputSchema,
  currentSupplements: z.array(currentSupplementEntrySchema).min(1),
});
