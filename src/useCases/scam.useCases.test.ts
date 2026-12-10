import { beforeEach, describe, expect, it, vi } from "vitest";
import { geminiServices } from "../services/gemini.service";
import { scamUseCases } from "./scam.useCases";

// Reemplazamos el servicio de Gemini por uno falso:
// así probamos el useCase sin llamar a la IA de verdad.
vi.mock("../services/gemini.service", () => ({
  geminiServices: { generateJson: vi.fn() },
}));

const generateJson = vi.mocked(geminiServices.generateJson);

const HIGH_RISK_ANSWER = JSON.stringify({
  riskLevel: "HIGH",
  reasons: ["Pide un código de seguridad", "Genera urgencia"],
  recommendations: ["No abras el enlace", "Llamá al banco por sus canales oficiales"],
});

describe("scamUseCases.analyze", () => {
  beforeEach(() => {
    generateJson.mockReset();
  });

  it("devuelve el análisis validado con el aviso de que es orientativo", async () => {
    generateJson.mockResolvedValue(HIGH_RISK_ANSWER);

    const result = await scamUseCases.analyze("Su cuenta fue bloqueada. Ingrese al enlace.");

    expect(result.riskLevel).toBe("HIGH");
    expect(result.reasons).toHaveLength(2);
    expect(result.disclaimer).toContain("orientativo");
  });

  it("oculta los datos sensibles ANTES de mandarlos a la IA", async () => {
    generateJson.mockResolvedValue(HIGH_RISK_ANSWER);

    const result = await scamUseCases.analyze("Mi DNI es 12.345.678, mandame el código 482913");

    const textSentToAI = generateJson.mock.calls[0][1];
    expect(textSentToAI).not.toContain("12.345.678");
    expect(textSentToAI).not.toContain("482913");
    expect(textSentToAI).toContain("[DNI]");
    expect(result.hiddenData).toEqual(["DNI", "número"]);
  });

  it("encierra el mensaje entre marcas para separarlo de las instrucciones", async () => {
    generateJson.mockResolvedValue(HIGH_RISK_ANSWER);

    await scamUseCases.analyze("Hola");

    expect(generateJson.mock.calls[0][1]).toBe("<mensaje>\nHola\n</mensaje>");
  });

  it("falla con AI-INVALID-RESPONSE si la IA no devuelve JSON", async () => {
    generateJson.mockResolvedValue("esto no es JSON");

    await expect(scamUseCases.analyze("Hola")).rejects.toThrow("AI-INVALID-RESPONSE");
  });

  it("falla con AI-INVALID-RESPONSE si el JSON no tiene la forma esperada", async () => {
    generateJson.mockResolvedValue(JSON.stringify({ riskLevel: "SUPER_HIGH" }));

    await expect(scamUseCases.analyze("Hola")).rejects.toThrow("AI-INVALID-RESPONSE");
  });

  it("deja pasar los errores del servicio para que el controller los traduzca", async () => {
    generateJson.mockRejectedValue(new Error("GEMINI-NOT-CONFIGURED"));

    await expect(scamUseCases.analyze("Hola")).rejects.toThrow("GEMINI-NOT-CONFIGURED");
  });
});
