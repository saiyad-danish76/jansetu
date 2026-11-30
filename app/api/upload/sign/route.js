import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getUser, err } from "@/lib/auth";

export async function POST(req) {
  try {
    const user = await getUser(req);
    if (!user) return err("Please login first", 401);
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      return err("Cloudinary keys are not set in environment variables", 500);
    }
    const timestamp = Math.round(Date.now() / 1000);
    const folder = "jansetu";
    const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, CLOUDINARY_API_SECRET);
    return NextResponse.json({
      timestamp,
      folder,
      signature,
      apiKey: CLOUDINARY_API_KEY,
      cloudName: CLOUDINARY_CLOUD_NAME,
    });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
