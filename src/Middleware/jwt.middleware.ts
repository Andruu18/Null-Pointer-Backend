// src/Middleware/jwt.ts
import { NextFunction, Request, Response } from "express";

// TEMPORAL: simula la sesión con el header x-user-id
const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.headers["x-user-id"];
  if (!userId || typeof userId !== "string") {
    return res.status(401).json({ message: "Falta el header x-user-id" });
  }
  req.user = { id: userId };
  next();
};

export { verifyToken };