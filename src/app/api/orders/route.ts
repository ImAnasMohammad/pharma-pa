import { NextRequest, NextResponse } from 'next/server';
import { OrderService } from '@/services/order.service';
import { OrderRepository } from '@/repositories/order.repository';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const requestedBranchId = searchParams.get('branchId');
  const role = (session.user as any).role;

  try {
    // If Admin/Manager and no branch requested, fetch all
    if ((role === 'Admin' || role === 'Manager') && (!requestedBranchId || requestedBranchId === 'all')) {
      const orders = await OrderRepository.findAll(100, 0);
      return NextResponse.json(orders);
    }

    // Otherwise fetch by branch
    const branchId = parseInt(requestedBranchId || (session.user as any).branchId);
    if (!branchId) {
       // Support for online orders with no branch yet
       const orders = await OrderRepository.findAll(100, 0);
       return NextResponse.json(orders);
    }

    const branchOrders = await OrderService.getBranchOrders(branchId);
    
    // For employees, also show unassigned online orders that need fulfillment
    if (role === 'Employee') {
       const unassignedOrders = await OrderRepository.findUnassignedOnlineOrders();
       // Merge and remove duplicates if any (though unassigned won't be in branchOrders)
       const combined = [...unassignedOrders, ...branchOrders.filter(bo => !unassignedOrders.find(uo => uo.id === bo.id))];
       return NextResponse.json(combined);
    }

    return NextResponse.json(branchOrders);
  } catch (error) {
    console.error('Fetch orders error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { order, items } = await req.json();
    const userId = parseInt((session.user as any).id);
    const orderId = await OrderService.placeOrder(userId, order, items);
    return NextResponse.json({ id: orderId, message: 'Order placed successfully' }, { status: 201 });
  } catch (error) {
    console.error('Order error:', error);
    return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
  }
}
