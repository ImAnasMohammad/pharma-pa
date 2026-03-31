import { NextRequest, NextResponse } from "next/server";
import { UserRepository } from "@/repositories/user.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session: any = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    const updateData: any = { ...data };

    // Prevent email updates as per requirement
    delete updateData.email;

    // Handle role_name to role_id conversion if needed
    if (data.role_name) {
      const roleId = await UserRepository.getRoleIdByName(data.role_name);
      if (roleId) {
        updateData.role_id = roleId;
        delete updateData.role_name;
      }
    }

    await UserRepository.updateProfile(parseInt(id), updateData);
    return NextResponse.json({ message: 'User updated successfully' });
  } catch (error: any) {
    console.error("Update user error:", error);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session: any = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Prevent self-deletion
    if (session.user.id === id) {
      return NextResponse.json({ error: 'You cannot delete your own account' }, { status: 400 });
    }

    await UserRepository.deleteUser(parseInt(id));
    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error: any) {
    console.error("Delete user error:", error);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}
