import { Router } from "express";
import { userControllers } from "../Controllers/Use.Controller";
import { verifyToken } from "../Middleware/jwt.middleware";
import { validateRegisterBody,validateLoginBody } from "../Middleware/User.Middleware";
import { validator } from "../Middleware/validator.middleware";

const userRouter = Router();

userRouter.post(
  "/register",
  validateRegisterBody,
  validator,
  userControllers.create,
);
userRouter.post(
  "/login",
  validateLoginBody,
  validator,
  userControllers.checkCredentials,
);
userRouter.get("/:id", verifyToken, userControllers.getProfile);
userRouter.get("/", userControllers.list);

export { userRouter };