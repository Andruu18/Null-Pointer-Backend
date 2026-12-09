import { body } from "express-validator";
import { USER_ROLE } from "../Models/User.Model";

const validateRegisterBody = [
  body("name").trim().notEmpty().withMessage("El campo nombre es obligatorio"),
  body("lastname")
    .trim()
    .notEmpty()
    .withMessage("El campo apellido es obligatorio"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El campo correo es obligatorio")
    .bail()
    .isEmail()
    .withMessage("El correo no es válido"),
  body("role")
    .notEmpty()
    .withMessage("El campo rol es obligatorio")
    .bail()
    .isIn(Object.values(USER_ROLE))
    .withMessage("El rol no es válido"),
];

const validateLoginBody = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El campo correo es obligatorio")
    .bail()
    .isEmail()
    .withMessage("El correo no es válido"),
];

export { validateRegisterBody, validateLoginBody };