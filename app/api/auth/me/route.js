import { NextResponse } from "next/server";
import { getUser, err, userView } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const user = await getUser(req);
  if (!user) return err("Not logged in", 401);
  return NextResponse.json({ user: userView(user) });
}
