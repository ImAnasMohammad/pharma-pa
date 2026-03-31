import { query, execute } from '@/lib/db';

export interface Supplier {
  id: number;
  name: string;
  contact_person: string;
  phone: string;
  address: string;
}

export const SupplierRepository = {
  async findAll(): Promise<Supplier[]> {
    return await query<Supplier>('SELECT * FROM suppliers');
  },

  async findById(id: number): Promise<Supplier | null> {
    const rows = await query<Supplier>('SELECT * FROM suppliers WHERE id = ?', [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  async create(supplier: Partial<Supplier>): Promise<number> {
    const sql = 'INSERT INTO suppliers (name, contact_person, phone, address) VALUES (?, ?, ?, ?)';
    const params = [
      supplier.name || "",
      supplier.contact_person || "",
      supplier.phone || "",
      supplier.address || ""
    ];
    const result: any = await execute(sql, params);
    return result.insertId;
  },

  async update(id: number, supplier: Partial<Supplier>): Promise<void> {
    const updateFields = Object.keys(supplier).filter(key => 
      key !== 'id' && supplier[key as keyof Supplier] !== undefined
    );
    
    if (updateFields.length === 0) return;

    const sql = `UPDATE suppliers SET ${updateFields.map(f => `${f} = ?`).join(', ')} WHERE id = ?`;
    const params = [...updateFields.map(f => supplier[f as keyof Supplier]), id];
    
    await execute(sql, params);
  },

  async delete(id: number): Promise<void> {
    await execute('DELETE FROM suppliers WHERE id = ?', [id]);
  }
};
