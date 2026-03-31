import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { OrderRepository } from "@/repositories/order.repository";
import OrderDetailsView from "@/components/orders/OrderDetailsView";
import { redirect, notFound } from "next/navigation";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session: any = await getServerSession(authOptions);
  
  if (!session) {
    redirect("/login");
  }

  const { id } = await params;
  const orderId = parseInt(id);

  if (isNaN(orderId)) {
    notFound();
  }
  const [order, items] = await Promise.all([
    OrderRepository.findById(orderId),
    OrderRepository.findItemsByOrderId(orderId)
  ]);

  if (!order) {
    notFound();
  }

  // Branch isolation security: Allow Admin OR same branch OR unassigned online orders
  const sessionBranchId = session.user.branchId;
  const orderBranchId = order.branch_id;
  
  const isBranchOrder = orderBranchId !== null && 
                        sessionBranchId !== null && 
                        Number(orderBranchId) === Number(sessionBranchId);
                        
  const isUnassignedOnline = order.order_type === 'online' && !orderBranchId;

  console.log(session.user.role,isUnassignedOnline,isBranchOrder,orderBranchId,sessionBranchId,session)
  if (session.user.role !== "Admin" && !isBranchOrder && !isUnassignedOnline) {
    console.warn(`[Security Alert] Unauthorized access attempt to Order ${orderId} by User ${session.user.id} (Branch: ${sessionBranchId})`);
    redirect("/employee/orders");
  }

  return (
    <div className="p-8">
      <OrderDetailsView 
        order={JSON.parse(JSON.stringify(order))} 
        items={JSON.parse(JSON.stringify(items))} 
      />
    </div>
  );
}
