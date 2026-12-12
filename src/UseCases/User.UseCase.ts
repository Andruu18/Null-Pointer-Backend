import { isValidObjectId } from "mongoose";
import { User } from "../Models/User.Model";
import { userServices } from "../Services/User.Service";

const userUseCases = {
  create: async (user: User) => {
    const userExists = await userServices.findByEmail(user.email.toLowerCase());
    if (userExists) {
      throw new Error("USER-ALREADY-EXISTS");
    }
    return await userServices.create(user);
  },
  // Login simulado: solo busca por correo (sin contraseña)
  checkCredentials: async (userCredentials: Pick<User, "email">) => {
    const userExists = await userServices.findByEmail(
      userCredentials.email.toLowerCase(),
    );
    if (!userExists) {
      throw new Error("INVALID-CREDENTIALS");
    }
    return userExists;
  },
  list: async () => {
  return await userServices.list();
},
  getProfile: async (id: string) => {
    if (!isValidObjectId(id)) {
      throw new Error("USER-NOT-FOUND");
    }
    const user = await userServices.findById(id);
    if (!user) {
        throw new Error("USER-NOT-FOUND")
    }
    return user;
  },
};

export { userUseCases };