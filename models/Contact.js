import mongoose from "mongoose";

const ContactSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["ambulance", "police", "fire", "other"], default: "other" },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    district: { type: String, default: "All", index: true }, // "All" = national number
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Contact || mongoose.model("Contact", ContactSchema);
