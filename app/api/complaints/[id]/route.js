import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getUser, err } from "@/lib/auth";
import { publicComplaint } from "@/lib/shape";
import Complaint from "@/models/Complaint";

export const dynamic = "force-dynamic";

export async function GET(req, { params }) {
  try {
    await connectDB();
    const user = await getUser(req);
    const c = await Complaint.findById(params.id);
    if (!c) return err("Complaint not found", 404);
    return NextResponse.json({ complaint: publicComplaint(c, user ? user._id : null) });
  } catch {
    return err("Complaint not found", 404);
  }
}
