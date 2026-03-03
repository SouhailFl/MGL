import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET — list games
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const profile = searchParams.get("profile");
  const status = searchParams.get("status");

  if (!profile) {
    return NextResponse.json({ error: "profile required" }, { status: 400 });
  }

  const where: any = { profile };
  if (status) where.status = status;

  try {
    const games = await prisma.gameEntry.findMany({
      where,
      orderBy: { addedAt: "desc" },
    });
    return NextResponse.json({ games });
  } catch (e) {
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}

// POST — add game
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const game = await prisma.gameEntry.create({ data: body });

    // Log activity
    await prisma.activityLog.create({
      data: {
        profile: body.profile,
        action: "added",
        gameTitle: body.title,
        details: `Added to ${body.status}`,
      },
    });

    return NextResponse.json({ game }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// PATCH — update game
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...data } = body;
    const game = await prisma.gameEntry.update({
      where: { id },
      data,
    });
    return NextResponse.json({ game });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// DELETE — remove game
export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = parseInt(searchParams.get("id") || "0");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  try {
    await prisma.gameEntry.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
