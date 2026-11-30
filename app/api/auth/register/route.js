import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { signToken, err, userView } from "@/lib/auth";
import User from "@/models/User";

export async function POST(req) {
  try {
    const { name, email, password, district, panchayat } = await req.json();
    if (!name || !email || !password) return err("Name, email and password are required");
    if (password.length < 6) return err("Password must be at least 6 characters");
    await connectDB();
    if (await User.findOne({ email: String(email).toLowerCase().trim() })) return err("This email is already registered");
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: String(name).trim().slice(0, 60),
      email,
      passwordHash,
      district: (district || "Patna").trim(),
      panchayat: (panchayat || "").trim(),
    });
    return NextResponse.json({ token: signToken(user), user: userView(user) });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
