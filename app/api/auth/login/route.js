import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { signToken, err, userView } from "@/lib/auth";
import User from "@/models/User";

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return err("Email and password are required");
    await connectDB();
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return err("Wrong email or password", 401);
    if (user.isBlocked) return err("This account is blocked", 403);
    return NextResponse.json({ token: signToken(user), user: userView(user) });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
