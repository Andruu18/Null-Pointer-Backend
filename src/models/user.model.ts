import { model, Schema } from "mongoose";

enum USER_ROLE {
  CAREGIVER = "CAREGIVER",
  FAMILY = "FAMILY",
  OLDER_ADULT = "OLDER-ADULT",
}

interface User {
  name: string;
  lastname: string;
  email: string;
  phone: string;
  password: string;
  role?: USER_ROLE;
}

const userSchema = new Schema<User>(
  {
    name: { type: String, required: true },
    lastname: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true, // no permite correos repetidos
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: true },
    // Guarda el hash de Bcrypt. select: false evita que salga en las consultas
    password: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(USER_ROLE) },
  },
  { timestamps: true },
);

const UserModel = model<User>("User", userSchema);

export type { User };
export { USER_ROLE, UserModel };
