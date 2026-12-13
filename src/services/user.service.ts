import { User, UserModel } from "../models/user.model";

const userServices = {
  create: async (user: User) => {
    return await UserModel.create(user);
  },
  findByEmail: async (email: string) => {
    return await UserModel.findOne({ email });
  },
  // Solo para el login: es la única consulta que trae la contraseña
  findByEmailWithPassword: async (email: string) => {
    return await UserModel.findOne({ email }).select("+password");
  },
  findById: async (id: string) => {
    return await UserModel.findById(id);
  },
};

export { userServices };
