import { NextFunction, Request, Response } from "express";
import { z } from "zod";

// Valida el body con un esquema de Zod y deja los datos ya limpios
const validateBody =
  (schema: z.ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      return res.status(400).json({
        message: "Revisa los datos del formulario",
        errors: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          msg: issue.message,
        })),
      });
    }

    req.body = result.data;
    next();
  };

export { validateBody };
