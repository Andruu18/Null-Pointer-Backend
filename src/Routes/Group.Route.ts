import { Router } from "express";
import { groupControllers } from "../Controllers/Group.Controller";
import { verifyToken } from "../Middleware/jwt.middleware";
import { validateGroupBody } from "../Middleware/Group.Middleware";
import { validator } from "../Middleware/validator.middleware";

const groupRouter = Router()

groupRouter.post(
  "/",
  verifyToken,
  validateGroupBody,
  validator,
  groupControllers.create,
);
groupRouter.get("/", verifyToken, groupControllers.listMine);

export { groupRouter };