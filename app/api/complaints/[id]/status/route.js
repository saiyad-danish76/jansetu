import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getUser, err } from "@/lib/auth";
import { publicComplaint, cleanMedia } from "@/lib/shape";
import { STATUSES } from "@/lib/constants";
import Complaint from "@/models/Complaint";

export async function PATCH(req, { params }) {
  try {
    const user = await getUser(req);
    if (!user || !["official", "admin"].includes(user.role)) return err("Only officials can update status", 403);
    const { status, remark, afterMedia } = await req.json();
    if (!STATUSES.includes(status)) return err("Invalid status");
    await connectDB();
    const c = await Complaint.findById(params.id);
    if (!c) return err("Complaint not found", 404);
    c.status = status;
    c.statusHistory.push({
      status,
      remark: String(remark || "").slice(0, 300) || `Marked as ${status}`,
    });
    const after = cleanMedia(afterMedia, 3);
    if (after.length) c.afterMedia = after;
    await c.save();
    return NextResponse.json({ complaint: publicComplaint(c, user._id) });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
