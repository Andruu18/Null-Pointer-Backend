import { z } from "zod";

const requiredText = (message: string) => z.string(message).trim().min(1, message);

const email = z
  .string("El correo es obligatorio")
  .trim()
  .toLowerCase()
  .pipe(z.email("El correo no es válido"));

const registerSchema = z.object({
  name: requiredText("El nombre es obligatorio").max(80, "El nombre es demasiado largo"),
  lastname: requiredText("El apellido es obligatorio").max(80, "El apellido es demasiado largo"),
  email,
  phone: requiredText("El teléfono es obligatorio")
    .min(7, "El teléfono es demasiado corto")
    .max(25, "El teléfono es demasiado largo")
    .regex(/^[0-9+()\s-]+$/, "El teléfono solo puede tener números"),
  password: z
    .string("La contraseña es obligatoria")
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    // Bcrypt ignora todo lo que pase de 72 bytes
    .refine((value) => Buffer.byteLength(value) <= 72, "La contraseña es demasiado larga"),
});

const loginSchema = z.object({
  email,
  password: z.string("La contraseña es obligatoria").min(1, "La contraseña es obligatoria"),
});

type RegisterData = z.infer<typeof registerSchema>;
type LoginData = z.infer<typeof loginSchema>;

export type { LoginData, RegisterData };
export { loginSchema, registerSchema };
