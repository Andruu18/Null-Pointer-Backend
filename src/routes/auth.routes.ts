import { Router } from "express";
import { authControllers } from "../controllers/auth.controller";
import { verifyToken } from "../middleware/jwt.middleware";
import { loginLimit } from "../middleware/loginLimit.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { loginSchema, registerSchema } from "../schemas/auth.schema";

const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), authControllers.register);
authRouter.post("/login", loginLimit, validateBody(loginSchema), authControllers.login);
authRouter.get("/me", verifyToken, authControllers.me);

export { authRouter };
