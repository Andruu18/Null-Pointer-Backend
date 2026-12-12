import { z } from "zod";

// Niveles de riesgo que pide la especificación (sección 08)
enum RISK_LEVEL {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
}

// Forma exacta que tiene que tener la respuesta de la IA.
// La IA puede equivocarse o devolver cualquier cosa: con Zod comprobamos
// que la respuesta cumpla esta forma ANTES de mostrársela al usuario.
const scamAnalysisSchema = z.object({
  riskLevel: z.enum(RISK_LEVEL),
  reasons: z.array(z.string().trim().min(1)).min(1).max(5),
  recommendations: z.array(z.string().trim().min(1)).min(1).max(5),
});

// z.infer arma el tipo de TypeScript a partir del esquema,
// así no hay que escribir la interface dos veces.
type ScamAnalysisResult = z.infer<typeof scamAnalysisSchema>;

// El mismo formato, escrito como lo pide Gemini ("responseSchema").
// Le indica a la IA que responda SOLO con este JSON.
const geminiScamResponseSchema = {
  type: "OBJECT",
  properties: {
    riskLevel: { type: "STRING", enum: Object.values(RISK_LEVEL) },
    reasons: { type: "ARRAY", items: { type: "STRING" } },
    recommendations: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["riskLevel", "reasons", "recommendations"],
};

export type { ScamAnalysisResult };
export { geminiScamResponseSchema, RISK_LEVEL, scamAnalysisSchema };
