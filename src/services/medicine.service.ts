import { MedicineRepository, Medicine } from '@/repositories/medicine.repository';
import { InventoryRepository, Batch } from '@/repositories/inventory.repository';
import { AuditService } from './audit.service';

export const MedicineService = {
  async getAllMedicines(page: number = 1, limit: number = 20) {
    const offset = (page - 1) * limit;
    return await MedicineRepository.findAll(limit, offset);
  },

  async getMedicineByBarcode(barcode: string) {
    return await MedicineRepository.findByBarcode(barcode);
  },

  async searchMedicines(query: string) {
    return await MedicineRepository.search(query);
  },

  async createMedicine(userId: number, medicineData: Partial<Medicine>) {
    const medicineId = await MedicineRepository.create(medicineData);
    await AuditService.log(userId, 'CREATE', 'medicine', medicineId);
    return medicineId;
  },

  async createBatch(userId: number, branchId: number, batchData: Partial<Batch>) {
    const batchId = await InventoryRepository.addBatch(batchData);
    // When a batch is added, we also update the branch inventory
    if (batchData.medicine_id && batchData.quantity) {
      await InventoryRepository.updateStock(batchData.medicine_id, branchId, batchData.quantity);
    }
    await AuditService.log(userId, 'CREATE_BATCH', 'medicine_batch', batchId);
    return batchId;
  }
};
