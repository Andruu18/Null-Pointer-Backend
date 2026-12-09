import { model, Schema, Types } from "mongoose";
import { USER_ROLE } from "./User.Model";

enum StatusMembership {
  Active = "ACTIVE",
  Revoked = "REVOKED",
}

interface Membership {
  group: Types.ObjectId;
  user: Types.ObjectId;
  role: USER_ROLE;
  isAdmin: boolean;
  status: StatusMembership;
}

const membershipSchema = new Schema<Membership>(
  {
    group: { type: Schema.Types.ObjectId, ref: "Group", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: {
      type: String,
      enum: Object.values(USER_ROLE),
      required: true,
    },
    isAdmin: { type: Boolean, default: false },
    status: {
      type: String,
      enum: Object.values(StatusMembership),
      default: StatusMembership.Active,
    },
  },
  { timestamps: true },
);

membershipSchema.index({ group: 1, user: 1 }, { unique: true });

const MembershipModel = model<Membership>("Membership", membershipSchema);

export type { Membership };
export { MembershipModel, StatusMembership };