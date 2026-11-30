import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getUser, err } from "@/lib/auth";
import { publicComplaint, cleanMedia } from "@/lib/shape";
import Complaint from "@/models/Complaint";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    await connectDB();
    const sp = new URL(req.url).searchParams;
    const q = {};
    if (sp.get("status")) q.status = sp.get("status");
    if (sp.get("category")) q.category = sp.get("category");
    if (sp.get("district")) q.district = sp.get("district");
    const list = await Complaint.find(q).sort({ createdAt: -1 }).limit(200);
    return NextResponse.json({ complaints: list.map((c) => publicComplaint(c)) });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}

export async function POST(req) {
  try {
    const user = await getUser(req);
    if (!user) return err("Please login first", 401);
    const b = await req.json();
    if (!b.title || !String(b.title).trim()) return err("Title is required");
    if (!b.category) return err("Category is required");
    if (typeof b.lat !== "number" || typeof b.lng !== "number") return err("Location is required");
    await connectDB();
    const c = await Complaint.create({
      ticketId: "JS-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      title: String(b.title).trim().slice(0, 120),
      description: String(b.description || "").slice(0, 1500),
      category: b.category,
      media: cleanMedia(b.media),
      lat: b.lat,
      lng: b.lng,
      address: String(b.address || "").slice(0, 200),
      district: b.district || user.district,
      panchayat: b.panchayat || user.panchayat,
      isAnonymous: !!b.isAnonymous,
      reportedBy: user._id,
      reporterName: user.name,
      statusHistory: [{ status: "Reported", remark: "Complaint submitted" }],
    });
    return NextResponse.json({ complaint: publicComplaint(c, user._id) });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
