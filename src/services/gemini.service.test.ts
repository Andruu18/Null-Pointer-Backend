import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { geminiServices } from "./gemini.service";

// En los tests NO llamamos a la Gemini de verdad (cuesta y depende de internet).
// vi.stubGlobal reemplaza fetch por una función falsa que devuelve lo que queremos.
function fakeFetch(status: number, body: unknown) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    json: async () => body,
  });
}

describe("geminiServices.generateJson", () => {
  beforeEach(() => {
    process.env.GEMINI_API_KEY = "clave-de-prueba";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.GEMINI_API_KEY;
  });

  it("devuelve el texto que responde Gemini", async () => {
    vi.stubGlobal(
      "fetch",
      fakeFetch(200, { candidates: [{ content: { parts: [{ text: '{"riskLevel":"LOW"}' }] } }] }),
    );
    const text = await geminiServices.generateJson("prompt", "mensaje", {});
    expect(text).toBe('{"riskLevel":"LOW"}');
  });

  it("falla con GEMINI-NOT-CONFIGURED si no hay API key", async () => {
    delete process.env.GEMINI_API_KEY;
    await expect(geminiServices.generateJson("prompt", "mensaje", {})).rejects.toThrow(
      "GEMINI-NOT-CONFIGURED",
    );
  });

  it("falla con GEMINI-REQUEST-FAILED si Gemini responde con error", async () => {
    vi.stubGlobal("fetch", fakeFetch(500, {}));
    await expect(geminiServices.generateJson("prompt", "mensaje", {})).rejects.toThrow(
      "GEMINI-REQUEST-FAILED",
    );
  });

  it("falla con GEMINI-EMPTY-RESPONSE si Gemini no devuelve texto", async () => {
    vi.stubGlobal("fetch", fakeFetch(200, { candidates: [] }));
    await expect(geminiServices.generateJson("prompt", "mensaje", {})).rejects.toThrow(
      "GEMINI-EMPTY-RESPONSE",
    );
  });
});
