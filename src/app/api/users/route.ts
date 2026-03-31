import { NextRequest, NextResponse } from "next/server";
import { UserRepository } from "@/repositories/user.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || !['Admin', 'Manager'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const staff = await UserRepository.findAllStaff();
    return NextResponse.json(staff);
  } catch (error: any) {
    console.error("Fetch staff error:", error);
    return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 });
  }
}
