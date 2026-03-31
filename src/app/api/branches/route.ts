import { NextRequest, NextResponse } from 'next/server';
import { BranchService } from '@/services/branch.service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== 'Admin') {
     // For non-admins, we might want to return only their assigned branch
     // But branches are generally public for selection or restricted to admin for management
     // For now, let's allow listing for all authenticated users for selection purposes
  }

  try {
    const branches = await BranchService.getAllBranches();
    return NextResponse.json(branches);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session || (session.user as any).role !== 'Admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const data = await req.json();
    const userId = parseInt((session.user as any).id);
    const branchId = await BranchService.createBranch(userId, data);
    return NextResponse.json({ id: branchId, message: 'Branch created successfully' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create branch' }, { status: 500 });
  }
}
