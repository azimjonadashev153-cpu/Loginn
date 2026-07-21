import { db } from "@/db";
import { savedPlaces } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

function validSession(value: string | null) {
  return value && /^[a-zA-Z0-9_-]{8,128}$/.test(value) ? value : null;
}

export async function GET(request: NextRequest) {
  const sessionId = validSession(request.nextUrl.searchParams.get("sessionId"));
  if (!sessionId) return NextResponse.json({ error: "Invalid session" }, { status: 400 });

  const results = await db.select().from(savedPlaces).where(eq(savedPlaces.sessionId, sessionId)).orderBy(desc(savedPlaces.createdAt)).limit(50);
  return NextResponse.json({ favorites: results });
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const sessionId = validSession(typeof body?.sessionId === "string" ? body.sessionId : null);
  const latitude = Number(body?.latitude);
  const longitude = Number(body?.longitude);
  const placeKey = typeof body?.placeKey === "string" ? body.placeKey.slice(0, 128) : "";
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 180) : "";

  if (!sessionId || !placeKey || !name || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return NextResponse.json({ error: "Invalid place data" }, { status: 400 });
  }

  const [favorite] = await db
    .insert(savedPlaces)
    .values({
      sessionId,
      placeKey,
      name,
      category: typeof body?.category === "string" ? body.category.slice(0, 64) : "Place",
      address: typeof body?.address === "string" ? body.address.slice(0, 500) : null,
      latitude,
      longitude,
    })
    .onConflictDoUpdate({
      target: [savedPlaces.sessionId, savedPlaces.placeKey],
      set: { name, category: typeof body?.category === "string" ? body.category.slice(0, 64) : "Place", address: typeof body?.address === "string" ? body.address.slice(0, 500) : null, latitude, longitude },
    })
    .returning();

  return NextResponse.json({ favorite }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const sessionId = validSession(request.nextUrl.searchParams.get("sessionId"));
  const placeKey = request.nextUrl.searchParams.get("placeKey")?.slice(0, 128);
  if (!sessionId || !placeKey) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  await db.delete(savedPlaces).where(and(eq(savedPlaces.sessionId, sessionId), eq(savedPlaces.placeKey, placeKey)));
  return NextResponse.json({ ok: true });
}
