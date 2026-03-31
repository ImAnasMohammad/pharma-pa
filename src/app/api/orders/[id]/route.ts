import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { OrderRepository } from "@/repositories/order.repository";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session: any = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const order: any = await OrderRepository.findById(parseInt(id));
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // RBAC: Employees can only see their branch orders
    if (session.user.role === 'Employee' && order.branch_id && order.branch_id !== session.user.branchId) {
       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const items = await OrderRepository.findItemsByOrderId(parseInt(id));
    
    return NextResponse.json({ ...order, items });
  } catch (error) {
    console.error('Fetch order detail error:', error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session: any = await getServerSession(authOptions);
    
    const allowedRoles = ['Admin', 'Manager', 'Employee'];
    if (!session || !allowedRoles.includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { status } = await req.json();
    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 });
    }

    const order = await OrderRepository.findById(parseInt(id));
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Branch Protection: Employees can only manage their own branch
    if (session.user.role === 'Employee' && order.branch_id !== session.user.branchId) {
      return NextResponse.json({ error: "Forbidden: You can only manage orders for your assigned branch." }, { status: 403 });
    }

    await OrderRepository.updateStatus(parseInt(id), status);
    
    return NextResponse.json({ message: `Order status updated to ${status}` });
  } catch (error: any) {
    console.error("Update order error:", error);
    return NextResponse.json({ error: "Failed to update order status" }, { status: 500 });
  }
}
