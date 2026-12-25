import { NextResponse } from "next/server";
import { getAuth, isAuthConfigured } from "@/lib/auth/server";

export default function proxy(request: Request) {
  if (!isAuthConfigured()) {
    return NextResponse.next();
  }
  return getAuth().middleware({
    loginUrl: "/login",
    publicRoutes: [
      "/",
      "/supplements",
      "/machinery",
      "/careers",
      "/careers/apply",
      "/login",
      "/forgot-password",
      "/reset-password",
      "/staff/login",
      "/api/leads",
      "/api/careers/apply",
    ],
  })(request as never);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};
