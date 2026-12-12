import { describe, expect, it } from "vitest";
import { maskSensitiveData } from "./maskSensitiveData";

describe("maskSensitiveData", () => {
  it("no cambia un texto sin datos sensibles", () => {
    const result = maskSensitiveData("Hola abuela, ¿cómo estás?");
    expect(result.maskedText).toBe("Hola abuela, ¿cómo estás?");
    expect(result.found).toEqual([]);
  });

  it("oculta un email", () => {
    const result = maskSensitiveData("Escribime a rosa.perez@gmail.com");
    expect(result.maskedText).toBe("Escribime a [EMAIL]");
    expect(result.found).toEqual(["email"]);
  });

  it("oculta un número de tarjeta con espacios", () => {
    const result = maskSensitiveData("Mi tarjeta es 4509 9535 6623 3704");
    expect(result.maskedText).toBe("Mi tarjeta es [TARJETA]");
  });

  it("oculta un CBU", () => {
    const result = maskSensitiveData("Transferí al CBU 0110599520000001234567");
    expect(result.maskedText).toBe("Transferí al CBU [CBU]");
  });

  it("oculta un DNI con puntos", () => {
    const result = maskSensitiveData("Mi DNI es 12.345.678");
    expect(result.maskedText).toBe("Mi DNI es [DNI]");
  });

  it("oculta un teléfono", () => {
    const result = maskSensitiveData("Llamá al +54 9 11 1234-5678 urgente");
    expect(result.maskedText).toBe("Llamá al [TELEFONO] urgente");
  });

  it("oculta un código de seguridad", () => {
    const result = maskSensitiveData("Su código es 482913, no lo comparta");
    expect(result.maskedText).toBe("Su código es [NUMERO], no lo comparta");
  });

  it("NO oculta los links, porque son una señal de estafa", () => {
    const result = maskSensitiveData("Ingrese a http://banco-seguro.xyz/login ya");
    expect(result.maskedText).toBe("Ingrese a http://banco-seguro.xyz/login ya");
  });

  it("avisa todos los tipos de datos que encontró", () => {
    const result = maskSensitiveData("Soy 12.345.678, mail rosa@gmail.com");
    expect(result.found).toEqual(["email", "DNI"]);
  });

  it("funciona igual si se llama dos veces seguidas", () => {
    maskSensitiveData("rosa@gmail.com");
    const result = maskSensitiveData("juan@gmail.com");
    expect(result.maskedText).toBe("[EMAIL]");
  });
});
