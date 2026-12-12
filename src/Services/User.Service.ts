import { HydratedDocument } from "mongoose";
import { UserModel, User } from "../Models/User.Model";

const userServices = {
  create: async (user: User) => {
    return await UserModel.create(user);
  },
  findByEmail: async (
    email: string,
  ): Promise<HydratedDocument<User> | null> => {
    return await UserModel.findOne({ email });
  },
  list: async () => {
    return await UserModel.find().sort({ createdAt: -1 });
  },
  findById: async (id: string) => {
    return await UserModel.findById(id);
  },
};

export { userServices };
