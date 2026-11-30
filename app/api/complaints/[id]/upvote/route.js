import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getUser, err } from "@/lib/auth";
import Complaint from "@/models/Complaint";

// Toggles the "Me too" support of the logged-in user.
export async function POST(req, { params }) {
  try {
    const user = await getUser(req);
    if (!user) return err("Please login to support a complaint", 401);
    await connectDB();
    const c = await Complaint.findById(params.id);
    if (!c) return err("Complaint not found", 404);
    const has = c.upvotes.some((u) => String(u) === String(user._id));
    if (has) c.upvotes.pull(user._id);
    else c.upvotes.push(user._id);
    await c.save();
    return NextResponse.json({ upvoteCount: c.upvotes.length + (c.extraSupport || 0), upvoted: !has });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
