import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { OrderRepository } from "@/repositories/order.repository";
import { InventoryRepository } from "@/repositories/inventory.repository";
import EmployeeOrdersClient from "./EmployeeOrdersClient";

export default async function EmployeeOrders() {
  const session: any = await getServerSession(authOptions);
  const branchId = session?.user?.branchId;
  
  if (!branchId && session?.user?.role !== "Admin") {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">No Branch Assigned</h1>
        <p className="text-zinc-500 mt-2">You are not currently assigned to any pharmacy branch. Please contact your administrator.</p>
      </div>
    );
  }

  const effectiveBranchId = branchId || 1; // Admins might still fallback to 1 for now if no branch set
  
  console.log(`[Employee Orders] Loading orders for branch: ${effectiveBranchId} (User: ${session?.user?.id}, Role: ${session?.user?.role})`);

  // Fetch orders and branch inventory for the POS system
  const [orders, inventory] = await Promise.all([
    OrderRepository.findByBranch(effectiveBranchId),
    InventoryRepository.getBranchInventory(effectiveBranchId)
  ]);

  return (
    <EmployeeOrdersClient 
      initialOrders={orders} 
      branchId={branchId} 
      inventory={inventory} 
      currentUserId={session?.user?.id}
    />
  );
}
