import { NextRequest, NextResponse } from 'next/server';
import { InventoryService } from '@/services/inventory.service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const branchId = searchParams.get('branchId');

  try {
    if (branchId === 'all' || !branchId) {
      const stock = await InventoryService.getAllStock();
      return NextResponse.json(stock);
    }
    
    const stock = await InventoryService.getBranchStock(parseInt(branchId));
    return NextResponse.json(stock);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !['Admin', 'Employee', 'Manager'].includes((session.user as any).role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { action, data } = await req.json();
    const userId = parseInt((session.user as any).id);

    if (action === 'RECEIVE') {
      await InventoryService.receiveStock(userId, data);
      return NextResponse.json({ message: 'Stock received successfully' });
    }

    if (action === 'ADJUST') {
      await InventoryService.adjustStock(userId, data);
      return NextResponse.json({ message: 'Stock adjusted successfully' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update stock' }, { status: 500 });
  }
}
