import { InventoryRepository, Batch } from '@/repositories/inventory.repository';
import { AuditService } from './audit.service';

export const InventoryService = {
  async getBranchStock(branchId: number) {
    return await InventoryRepository.getBranchInventory(branchId);
  },

  async getAllStock() {
    return await InventoryRepository.getAllAggregatedInventory();
  },

  async receiveStock(userId: number, batchData: any) {
    // 1. Validate Expiry Date
    if (batchData.expiry_date) {
      const date = new Date(batchData.expiry_date);
      if (isNaN(date.getTime())) {
        throw new Error("Invalid expiry date provided");
      }
    }

    // 2. Add batch record
    await InventoryRepository.addBatch(batchData);

    // 2. Update total stock for the branch
    if (batchData.medicine_id && batchData.branch_id && batchData.quantity) {
      await InventoryRepository.updateStock(
        batchData.medicine_id,
        batchData.branch_id,
        batchData.quantity
      );

      await AuditService.log(
        userId,
        'RECEIVE_STOCK',
        'medicine_inventory',
        batchData.medicine_id
      );
    }
  },

  async adjustStock(userId: number, data: { medicine_id: number, branch_id: number, quantity: number, reason: string }) {
    // For adjustment, we calculate the delta if we want to use updateStock, 
    // or we might need a setStock method. Let's use updateStock by calculating delta or just set it.
    // Let's implement setStock in repo for adjustments to be precise.
    const current = await InventoryRepository.getMedicineStock(data.medicine_id, data.branch_id);
    const currentQty = current ? current.quantity : 0;
    const delta = data.quantity - currentQty;

    await InventoryRepository.updateStock(data.medicine_id, data.branch_id, delta);

    await AuditService.log(
      userId,
      'ADJUST_STOCK',
      'medicine_inventory',
      data.medicine_id,
      `Adjusted from ${currentQty} to ${data.quantity}. Reason: ${data.reason}`
    );
  },

  async getAlerts(branchId: number) {
    const expiring = await InventoryRepository.getExpiringBatches(90); // 90 days alert
    const inventory = await InventoryRepository.getBranchInventory(branchId);
    const lowStock = inventory.filter(item => item.total_stock <= item.low_stock_threshold);

    return { expiring, lowStock };
  }
};
