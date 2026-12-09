import { body } from "express-validator";

const validateGroupBody = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("El campo nombre es obligatorio")
    .bail()
    .isLength({ min: 2, max: 60 })
    .withMessage("El nombre debe tener entre 2 y 60 caracteres"),
];

export { validateGroupBody };