import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getUser, err } from "@/lib/auth";
import { cleanMedia } from "@/lib/shape";
import News from "@/models/News";

export const dynamic = "force-dynamic";

function view(n) {
  const o = n.toObject ? n.toObject() : n;
  return {
    id: String(o._id),
    title: o.title,
    body: o.body,
    media: o.media || [],
    district: o.district,
    panchayat: o.panchayat,
    authorName: o.authorName || "Citizen",
    isOfficial: !!o.isOfficial,
    upvoteCount: (o.upvotes || []).length + (o.extraSupport || 0),
    createdAt: o.createdAt,
  };
}

export async function GET(req) {
  try {
    await connectDB();
    const district = new URL(req.url).searchParams.get("district");
    const q = district ? { district } : {};
    const list = await News.find(q).sort({ createdAt: -1 }).limit(50);
    return NextResponse.json({ news: list.map(view) });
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
    await connectDB();
    const n = await News.create({
      title: String(b.title).trim().slice(0, 140),
      body: String(b.body || "").slice(0, 2000),
      media: cleanMedia(b.media, 3),
      district: user.district,
      panchayat: user.panchayat,
      postedBy: user._id,
      authorName: user.name,
      isOfficial: ["official", "admin"].includes(user.role),
    });
    return NextResponse.json({ news: view(n) });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
