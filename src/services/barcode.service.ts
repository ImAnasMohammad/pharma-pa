import { MedicineRepository } from "@/repositories/medicine.repository";

export const BarcodeService = {
  /**
   * Scans a barcode and returns the medicine details if it exists.
   * If it doesn't exist, it informs the caller to trigger the "Create New" flow.
   */
  async scanBarcode(barcode: string) {
    const medicine = await MedicineRepository.findByBarcode(barcode);
    
    if (medicine) {
      return {
        exists: true,
        data: medicine
      };
    }

    return {
      exists: false,
      message: "Medicine not found. Redirecting to creation flow..."
    };
  }
};
