import { Request, Response } from "express";
import { authUseCases } from "../useCases/auth.useCases";

const DUPLICATED_EMAIL = "Ese correo ya está registrado";

// Mongo devuelve el código 11000 si dos registros iguales llegan a la vez
const isDuplicatedKey = (error: unknown) =>
  typeof error === "object" && error !== null && "code" in error && error.code === 11000;

const authControllers = {
  register: async (req: Request, res: Response) => {
    try {
      const user = await authUseCases.register(req.body);
      res.status(201).json({ message: "Usuario creado con éxito", user });
    } catch (error) {
      if (
        (error instanceof Error && error.message === "USER-ALREADY-EXISTS") ||
        isDuplicatedKey(error)
      ) {
        return res.status(409).json({
          message: DUPLICATED_EMAIL,
          errors: [{ path: "email", msg: DUPLICATED_EMAIL }],
        });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo crear el usuario" });
    }
  },
  login: async (req: Request, res: Response) => {
    try {
      const session = await authUseCases.login(req.body);
      res.status(200).json(session);
    } catch (error) {
      if (error instanceof Error && error.message === "INVALID-CREDENTIALS") {
        return res.status(401).json({ message: "Correo o contraseña incorrectos" });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo iniciar sesión" });
    }
  },
  me: async (req: Request, res: Response) => {
    try {
      const user = await authUseCases.getProfile(req.user!.id);
      res.status(200).json(user);
    } catch (error) {
      if (error instanceof Error && error.message === "USER-NOT-FOUND") {
        return res.status(401).json({ message: "La sesión ya no es válida" });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo obtener el perfil" });
    }
  },
};

export { authControllers };
