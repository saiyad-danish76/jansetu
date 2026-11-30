import mongoose from "mongoose";

const WorkSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, default: "Road" },
    description: { type: String, default: "" },
    place: { type: String, default: "" },
    lat: Number,
    lng: Number,
    district: { type: String, default: "Patna", index: true },
    panchayat: { type: String, default: "" },
    scheme: { type: String, default: "" },
    amount: { type: Number, default: 0 }, // in rupees
    contractor: { type: String, default: "" },
    sanctionDate: Date,
    startDate: Date,
    expectedEnd: Date,
    status: { type: String, enum: ["Planned", "Ongoing", "Completed"], default: "Planned" },
    progress: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Work || mongoose.model("Work", WorkSchema);
