import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { connectDB } from "./db";
import User from "@/models/User";

export function signToken(user) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set in environment variables");
  return jwt.sign({ id: String(user._id), role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// Returns the logged-in user (without password) or null.
export async function getUser(req) {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token || !process.env.JWT_SECRET) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    await connectDB();
    const user = await User.findById(payload.id).select("-passwordHash");
    if (!user || user.isBlocked) return null;
    return user;
  } catch {
    return null;
  }
}

export const err = (message, status = 400) => NextResponse.json({ error: message }, { status });

export const userView = (u) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  role: u.role,
  state: u.state,
  district: u.district,
  panchayat: u.panchayat,
});
