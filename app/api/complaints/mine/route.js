import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getUser, err } from "@/lib/auth";
import { publicComplaint } from "@/lib/shape";
import Complaint from "@/models/Complaint";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const user = await getUser(req);
    if (!user) return err("Please login first", 401);
    await connectDB();
    const list = await Complaint.find({ reportedBy: user._id }).sort({ createdAt: -1 }).limit(100);
    return NextResponse.json({ complaints: list.map((c) => publicComplaint(c, user._id)) });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
