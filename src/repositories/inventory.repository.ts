import { query, execute } from '@/lib/db';
import { Branch } from './branch.repository';

export interface InventoryItem {
  id: number;
  medicine_id: number;
  branch_id: number;
  quantity: number;
}

export interface Batch {
  id: number;
  medicine_id: number;
  batch_number: string;
  quantity: number;
  expiry_date: Date;
  purchase_price: number;
  supplier_id: number;
}

export const InventoryRepository = {
  async getBranchInventory(branchId: number): Promise<any[]> {
    const sql = `
      SELECT i.*, m.name as medicine_name, m.generic_name, m.barcode, m.sku, m.price
      FROM inventory i
      JOIN medicines m ON i.medicine_id = m.id
      WHERE i.branch_id = ?
    `;
    return await query(sql, [branchId]);
  },

  async getAllAggregatedInventory(): Promise<any[]> {
    const sql = `
      SELECT 
        m.id as medicine_id,
        m.name as medicine_name,
        m.generic_name,
        m.sku,
        m.barcode,
        m.dosage_form,
        m.strength,
        b.id as branch_id,
        b.name as branch_name,
        COALESCE(i.quantity, 0) as quantity
      FROM medicines m
      CROSS JOIN branches b
      LEFT JOIN inventory i ON m.id = i.medicine_id AND b.id = i.branch_id
      ORDER BY m.name ASC, b.name ASC
    `;
    return await query(sql);
  },

  async getMedicineStock(medicineId: number, branchId: number): Promise<InventoryItem | null> {
    const rows = await query<InventoryItem>(
      'SELECT * FROM inventory WHERE medicine_id = ? AND branch_id = ?',
      [medicineId, branchId]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async updateStock(medicineId: number, branchId: number, quantityChange: number) {
    const sql = `
      INSERT INTO inventory (medicine_id, branch_id, quantity)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE quantity = quantity + ?
    `;
    return await execute(sql, [medicineId, branchId, quantityChange, quantityChange]);
  },

  async addBatch(batch: Partial<Batch>): Promise<number> {
    const sql = `
      INSERT INTO medicine_batches (medicine_id, batch_number, quantity, expiry_date, purchase_price, supplier_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result: any = await execute(sql, [
      batch.medicine_id,
      batch.batch_number,
      batch.quantity,
      batch.expiry_date || null,
      batch.purchase_price,
      batch.supplier_id
    ]);
    return result.insertId;
  },

  async getExpiringBatches(days: number = 30): Promise<Batch[]> {
    const sql = `
      SELECT * FROM medicine_batches 
      WHERE expiry_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
      AND quantity > 0
    `;
    return await query<Batch>(sql, [days]);
  }
};
