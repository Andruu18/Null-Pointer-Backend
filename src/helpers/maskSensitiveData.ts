// Oculta datos sensibles de un texto antes de mandarlo a la IA.
// La especificación pide: "ocultar identificadores detectables antes de consultar la API".
// Los links NO se ocultan: son una de las señales más importantes de una estafa.

// Cada regla: qué buscar (expresión regular), con qué reemplazarlo y cómo se llama.
// El orden importa: primero lo más largo y específico (CBU, tarjeta),
// después lo más general (cualquier número largo).
const RULES = [
  {
    name: "email",
    pattern: /[^\s@]+@[^\s@]+\.[^\s@]+/g,
    replacement: "[EMAIL]",
  },
  {
    // CBU o CVU: 22 dígitos seguidos
    name: "CBU",
    pattern: /\b\d{22}\b/g,
    replacement: "[CBU]",
  },
  {
    // Tarjeta: 16 dígitos en 4 grupos de 4, pegados o separados por espacio o guion.
    // Se exigen grupos de 4 para no confundir un teléfono largo con una tarjeta.
    name: "tarjeta",
    pattern: /\b\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{4}\b/g,
    replacement: "[TARJETA]",
  },
  {
    // DNI con puntos: 12.345.678
    name: "DNI",
    pattern: /\b\d{1,2}\.\d{3}\.\d{3}\b/g,
    replacement: "[DNI]",
  },
  {
    // Teléfono: +54 9 11 1234-5678, 11 1234 5678, 15-1234-5678
    name: "teléfono",
    pattern: /\+?\d[\d\s-]{7,}\d/g,
    replacement: "[TELEFONO]",
  },
  {
    // Cualquier otro número de 4 dígitos o más: códigos de seguridad, DNI sin puntos, etc.
    name: "número",
    pattern: /\b\d{4,}\b/g,
    replacement: "[NUMERO]",
  },
];

function maskSensitiveData(text: string) {
  let maskedText = text;
  const found: string[] = [];

  for (const rule of RULES) {
    if (rule.pattern.test(maskedText)) {
      found.push(rule.name);
      maskedText = maskedText.replace(rule.pattern, rule.replacement);
    }
    // Las expresiones con /g recuerdan dónde quedaron después de test().
    // Las reiniciamos para que la próxima llamada empiece desde el principio.
    rule.pattern.lastIndex = 0;
  }

  // found: qué tipos de datos se ocultaron, para avisarle al usuario
  return { maskedText, found };
}

export { maskSensitiveData };
