import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { err } from "@/lib/auth";
import Contact from "@/models/Contact";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    await connectDB();
    const district = new URL(req.url).searchParams.get("district");
    const q = district ? { district: { $in: [district, "All"] } } : {};
    const list = await Contact.find(q).sort({ district: -1, type: 1 });
    return NextResponse.json({
      contacts: list.map((c) => ({
        id: String(c._id),
        type: c.type,
        name: c.name,
        phone: c.phone,
        district: c.district,
        note: c.note,
      })),
    });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
