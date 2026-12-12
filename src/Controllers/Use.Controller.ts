import { Request, Response } from "express";
import { userUseCases } from "../UseCases/User.UseCase";

const userControllers = {
  create: async (req: Request, res: Response) => {
    try {
      const { name, lastname, email, role } = req.body;
      const user = await userUseCases.create({ name, lastname, email, role });
      res.status(201).json({
        message: "Usuario creado con exito!",
        user,
      });
    } catch (error) {
      if (error instanceof Error && error.message === "USER-ALREADY-EXISTS") {
        return res.status(400).json({ message: "El usuario ya existe" });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo crear el usuario" });
    }
  },
  list: async (_req: Request, res: Response) => {
  try {
    const users = await userUseCases.list();
    res.status(200).json(users);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "No se pudieron obtener los usuarios" });
  }
},
  checkCredentials: async (req: Request, res: Response) => {
    try {
      const user = await userUseCases.checkCredentials({
        email: req.body.email,
      });
      res.status(200).json({
        message: "Usuario logueado correctamente",
        user,
      });
    } catch (error) {
      if (error instanceof Error && error.message === "INVALID-CREDENTIALS") {
        return res.status(401).json({ message: "Credenciales invalidas" });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo iniciar sesión" });
    }
  },
  getProfile: async (req: Request, res: Response) => {
    try {
      const user = await userUseCases.getProfile(req.user!.id);
      res.status(200).json(user);
    } catch (error) {
      if (error instanceof Error && error.message === "USER-NOT-FOUND") {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo obtener el perfil" });
    }
  },
};

export { userControllers };