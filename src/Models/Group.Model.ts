import { model, Schema, Types } from "mongoose";

interface IGroup {
  name: string;
  createdBy: Types.ObjectId;
}

const groupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true},
);

const GroupModel = model<IGroup>("Group", groupSchema);

export type { IGroup };
export { GroupModel };