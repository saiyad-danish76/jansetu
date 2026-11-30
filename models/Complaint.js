import mongoose from "mongoose";

const MediaSchema = new mongoose.Schema({ url: String, type: { type: String, default: "image" } }, { _id: false });

const ComplaintSchema = new mongoose.Schema(
  {
    ticketId: { type: String, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      required: true,
      enum: ["Road / Pothole", "Drain / Sewage", "Electricity", "Water Supply", "Garbage / Sanitation", "Streetlight", "Other"],
    },
    media: [MediaSchema],
    afterMedia: [MediaSchema],
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String, default: "" },
    district: { type: String, default: "Patna", index: true },
    panchayat: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Reported", "Seen", "In Progress", "Resolved", "Rejected"],
      default: "Reported",
      index: true,
    },
    isAnonymous: { type: Boolean, default: false },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    reporterName: { type: String, default: "" },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    extraSupport: { type: Number, default: 0 }, // used only for demo/seed data
    statusHistory: [{ status: String, remark: String, at: { type: Date, default: Date.now } }],
  },
  { timestamps: true }
);

export default mongoose.models.Complaint || mongoose.model("Complaint", ComplaintSchema);
