import { NextRequest, NextResponse } from "next/server";
import { UserRepository } from "@/repositories/user.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const { oldPassword, newPassword } = await req.json();

    if (!oldPassword || !newPassword) {
      return NextResponse.json({ error: 'Both old and new passwords are required' }, { status: 400 });
    }

    // Verify current user
    const user = await UserRepository.findByEmail(session.user.email);
    if (!user || !user.password_hash) {
      return NextResponse.json({ error: 'User not found or password not set' }, { status: 404 });
    }

    // Check old password
    const isValid = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isValid) {
      return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
    }

    // Hash and update new password
    const newHash = await bcrypt.hash(newPassword, 10);
    await UserRepository.updatePassword(userId, newHash);

    return NextResponse.json({ message: 'Password updated successfully' });
  } catch (error: any) {
    console.error("Change password error:", error);
    return NextResponse.json({ error: 'Failed to update password' }, { status: 500 });
  }
}
