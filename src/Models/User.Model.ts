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
  role: USER_ROLE;
}

const userSchema = new Schema<User>(
  {
    name: {
      type: String,
      required: true,
    },
    lastname: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: Object.values(USER_ROLE),
      required: true,
    },
  },
  { timestamps: true },
);

const UserModel = model<User>("User", userSchema);

export type { User };
export { USER_ROLE, UserModel };