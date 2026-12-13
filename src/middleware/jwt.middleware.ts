import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

// Para rutas privadas: exige el header "Authorization: Bearer <token>"
const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  const [type, token] = req.headers.authorization?.split(" ") ?? [];
  const secret = process.env.JWT_SECRET;

  if (type !== "Bearer" || !token || !secret) {
    return res.status(401).json({ message: "Tienes que iniciar sesión" });
  }

  try {
    const payload = jwt.verify(token, secret) as { id: string };
    req.user = { id: payload.id };
    next();
  } catch {
    res.status(401).json({ message: "Token inválido o vencido" });
  }
};

export { verifyToken };
