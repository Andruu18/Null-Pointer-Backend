// Conexión con la API de Gemini (Google).
// Mismo estilo que groq.service.ts del proyecto de clase: fetch directo,
// tiempo límite y errores con código que después traduce el controller.
// La API key vive SOLO en el servidor (.env), nunca en el frontend.

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
}

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models";

const geminiServices = {
  // Le pide a Gemini una respuesta en JSON con la forma de responseSchema.
  // Devuelve el texto tal cual llega: validarlo es trabajo del useCase (con Zod).
  generateJson: async (
    systemPrompt: string,
    userText: string,
    responseSchema: object,
  ) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI-NOT-CONFIGURED");

    const model = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";

    const response = await fetch(`${GEMINI_URL}/${model}:generateContent`, {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userText }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 800,
          responseMimeType: "application/json",
          responseSchema,
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) throw new Error("GEMINI-REQUEST-FAILED");

    const data = (await response.json()) as GeminiResponse;
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error("GEMINI-EMPTY-RESPONSE");

    return text;
  },
};

export { geminiServices };
