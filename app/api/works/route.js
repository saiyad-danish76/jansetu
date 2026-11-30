import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { err } from "@/lib/auth";
import Work from "@/models/Work";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    await connectDB();
    const sp = new URL(req.url).searchParams;
    const q = {};
    if (sp.get("district")) q.district = sp.get("district");
    if (sp.get("status")) q.status = sp.get("status");
    const list = await Work.find(q).sort({ sanctionDate: -1 }).limit(200);
    const works = list.map((w) => {
      const o = w.toObject();
      return { ...o, id: String(o._id), _id: undefined, __v: undefined };
    });
    return NextResponse.json({ works });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
