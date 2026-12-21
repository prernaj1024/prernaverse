import { connection, NextResponse } from "next/server";

/** The resume carries a phone number, so it lives in Vercel Blob and only its URL is configured here. */
export async function GET() {
  await connection();

  const url = process.env.RESUME_URL?.trim();
  if (!url) {
    return NextResponse.json({ error: "not_configured", message: "Resume is not available yet." }, { status: 404 });
  }
  return NextResponse.redirect(url, 307);
}
