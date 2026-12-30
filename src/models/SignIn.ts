import mongoose, { Schema, type Model } from "mongoose";

/* One line per sign-in code sent, per "find my booking" try and per admin sign-in try. Used to check codes and to stop guessing.
   MongoDB deletes each line by itself after a day. */
const SignInSchema = new Schema({
  kind: { type: String, enum: ["code", "find", "admin"], required: true },
  email: { type: String, required: true },
  sender: { type: String, default: "" },
  hash: { type: String, default: "" },
  tries: { type: Number, default: 0 },
  used: { type: Boolean, default: false },
  at: { type: Date, default: Date.now, expires: 60 * 60 * 24 },
});
SignInSchema.index({ email: 1, kind: 1, at: -1 });
SignInSchema.index({ sender: 1, kind: 1, at: -1 });

export type SignInDoc = { _id: mongoose.Types.ObjectId; kind: "code" | "find" | "admin"; email: string; sender: string; hash: string; tries: number; used: boolean; at: Date };
if (process.env.NODE_ENV === "development" && mongoose.models.SignIn) mongoose.deleteModel("SignIn");
export const SignIn: Model<SignInDoc> = mongoose.models.SignIn ?? mongoose.model<SignInDoc>("SignIn", SignInSchema);
