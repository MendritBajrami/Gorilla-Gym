import { NextResponse } from "next/server";
import { getAuth, isAuthConfigured } from "@/lib/auth/server";

export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!isAuthConfigured()) return NextResponse.json({ error: "Auth not configured." }, { status: 503 });
  return getAuth().handler().GET(request, context as never);
}
export async function POST(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!isAuthConfigured()) return NextResponse.json({ error: "Auth not configured." }, { status: 503 });
  return getAuth().handler().POST(request, context as never);
}
export async function PUT(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!isAuthConfigured()) return NextResponse.json({ error: "Auth not configured." }, { status: 503 });
  return getAuth().handler().PUT(request, context as never);
}
export async function DELETE(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!isAuthConfigured()) return NextResponse.json({ error: "Auth not configured." }, { status: 503 });
  return getAuth().handler().DELETE(request, context as never);
}
export async function PATCH(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!isAuthConfigured()) return NextResponse.json({ error: "Auth not configured." }, { status: 503 });
  return getAuth().handler().PATCH(request, context as never);
}
