import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const TeamMemberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: "" },
    about: { type: String, default: "" },
    photo: { type: Schema.Types.Mixed, default: null },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type TeamMemberDoc = InferSchemaType<typeof TeamMemberSchema>;
export const TeamMember: Model<TeamMemberDoc> = mongoose.models.TeamMember ?? mongoose.model("TeamMember", TeamMemberSchema);
