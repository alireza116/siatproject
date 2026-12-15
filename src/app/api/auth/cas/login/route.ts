import { NextRequest, NextResponse } from "next/server";
import { getCasCallbackUrl } from "@/lib/env";
import { CAS_NEXT_COOKIE, safeNextPath } from "@/lib/join-link";

const CAS_LOGIN = "https://cas.sfu.ca/cas/login";

export async function GET(req: NextRequest) {
  if (process.env.ENABLE_CAS !== "true") {
    return NextResponse.json({ error: "CAS is disabled" }, { status: 400 });
  }
  const service = encodeURIComponent(getCasCallbackUrl());
  const res = NextResponse.redirect(`${CAS_LOGIN}?service=${service}`);

  // The CAS service URL must match the registered one exactly, so the page to
  // return to (e.g. a class join link) rides in a short-lived cookie instead.
  const next = safeNextPath(req.nextUrl.searchParams.get("next"));
  if (next) {
    res.cookies.set(CAS_NEXT_COOKIE, next, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: (process.env.AUTH_URL ?? "").startsWith("https://"),
      maxAge: 15 * 60,
    });
  }
  return res;
}
