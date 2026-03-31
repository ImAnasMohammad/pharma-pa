import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { InventoryRepository } from "@/repositories/inventory.repository";
import { BranchRepository } from "@/repositories/branch.repository";
import { MedicineRepository } from "@/repositories/medicine.repository";
import EmployeeInventoryClient from "./EmployeeInventoryClient";

export default async function EmployeeInventory() {
  const session: any = await getServerSession(authOptions);
  const branchId = session?.user?.branchId || 1; 

  // Fetch initial data
  const [inventory, branch, medicines] = await Promise.all([
    InventoryRepository.getBranchInventory(branchId),
    BranchRepository.findById(branchId),
    MedicineRepository.search()
  ]);

  if (!branch) {
     return <div>Branch not found. Please contact administrator.</div>;
  }

  return (
    <EmployeeInventoryClient 
      initialInventory={inventory}
      branches={[{ id: branch.id, name: branch.name }]}
      medicines={medicines.map(m => ({ id: m.id, name: m.name }))}
      currentBranchId={branchId}
    />
  );
}
