import { describe, expect, it } from "vitest";
import { scamAnalysisSchema } from "./scamAnalysis.schema";

describe("scamAnalysisSchema", () => {
  it("acepta una respuesta correcta", () => {
    const result = scamAnalysisSchema.safeParse({
      riskLevel: "HIGH",
      reasons: ["Pide un código de seguridad", "Genera urgencia"],
      recommendations: ["No abras el enlace", "Llamá al banco por sus canales oficiales"],
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un nivel de riesgo que no existe", () => {
    const result = scamAnalysisSchema.safeParse({
      riskLevel: "VERY_HIGH",
      reasons: ["x"],
      recommendations: ["y"],
    });
    expect(result.success).toBe(false);
  });

  it("rechaza una respuesta sin motivos", () => {
    const result = scamAnalysisSchema.safeParse({
      riskLevel: "LOW",
      reasons: [],
      recommendations: ["Verificá por un canal oficial"],
    });
    expect(result.success).toBe(false);
  });

  it("rechaza una respuesta a la que le falta un campo", () => {
    const result = scamAnalysisSchema.safeParse({ riskLevel: "MEDIUM", reasons: ["x"] });
    expect(result.success).toBe(false);
  });

  it("rechaza motivos vacíos o solo con espacios", () => {
    const result = scamAnalysisSchema.safeParse({
      riskLevel: "LOW",
      reasons: ["   "],
      recommendations: ["y"],
    });
    expect(result.success).toBe(false);
  });

  it("rechaza más de 5 recomendaciones", () => {
    const result = scamAnalysisSchema.safeParse({
      riskLevel: "LOW",
      reasons: ["x"],
      recommendations: ["1", "2", "3", "4", "5", "6"],
    });
    expect(result.success).toBe(false);
  });
});
