import { NextFunction, Request, Response } from "express";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutos

// Intentos por IP, guardados en memoria (se borran si se reinicia el servidor)
const attempts = new Map<string, { count: number; resetAt: number }>();

const loginLimit = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip ?? "desconocida";
  const now = Date.now();
  let entry = attempts.get(ip);

  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + WINDOW_MS };
    attempts.set(ip, entry);
  }

  if (entry.count >= MAX_ATTEMPTS) {
    const minutes = Math.ceil((entry.resetAt - now) / 60000);
    return res.status(429).json({
      message: `Demasiados intentos. Prueba de nuevo en ${minutes} minutos.`,
    });
  }

  // Se cuenta antes de responder, así no se esquiva mandando muchos juntos
  const current = entry;
  current.count++;

  // Si el login salió bien, ese intento no cuenta
  res.on("finish", () => {
    if (res.statusCode === 200) current.count--;
  });

  next();
};

export { loginLimit };
