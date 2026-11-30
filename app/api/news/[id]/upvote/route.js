import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getUser, err } from "@/lib/auth";
import News from "@/models/News";

export async function POST(req, { params }) {
  try {
    const user = await getUser(req);
    if (!user) return err("Please login to support a post", 401);
    await connectDB();
    const n = await News.findById(params.id);
    if (!n) return err("News not found", 404);
    const has = n.upvotes.some((u) => String(u) === String(user._id));
    if (has) n.upvotes.pull(user._id);
    else n.upvotes.push(user._id);
    await n.save();
    return NextResponse.json({ upvoteCount: n.upvotes.length + (n.extraSupport || 0), upvoted: !has });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
