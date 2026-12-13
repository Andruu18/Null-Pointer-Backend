import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { isValidObjectId } from "mongoose";
import type { LoginData, RegisterData } from "../schemas/auth.schema";
import { userServices } from "../services/user.service";

// Datos del usuario que se pueden mandar al front (nunca la contraseña)
const toPublicUser = (user: {
  _id: unknown;
  name: string;
  lastname: string;
  email: string;
  phone: string;
}) => ({
  _id: String(user._id),
  name: user.name,
  lastname: user.lastname,
  email: user.email,
  phone: user.phone,
});

const authUseCases = {
  register: async (data: RegisterData) => {
    const userExists = await userServices.findByEmail(data.email);
    if (userExists) throw new Error("USER-ALREADY-EXISTS");

    const password = await bcrypt.hash(data.password, 10);
    const user = await userServices.create({ ...data, password });
    return toPublicUser(user);
  },
  login: async ({ email, password }: LoginData) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT-NOT-CONFIGURED");

    const user = await userServices.findByEmailWithPassword(email);
    // Mismo error en los dos casos: no revelamos si el correo existe
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new Error("INVALID-CREDENTIALS");
    }

    const expiresIn = (process.env.JWT_EXPIRES_IN || "1h") as SignOptions["expiresIn"];
    const token = jwt.sign({ id: String(user._id) }, secret, { expiresIn });

    return { token, user: toPublicUser(user) };
  },
  getProfile: async (id: string) => {
    const user = isValidObjectId(id) ? await userServices.findById(id) : null;
    if (!user) throw new Error("USER-NOT-FOUND");
    return toPublicUser(user);
  },
};

export { authUseCases };
