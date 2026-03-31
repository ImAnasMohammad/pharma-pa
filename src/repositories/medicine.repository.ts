import { query, execute } from '@/lib/db';

export interface Medicine {
  id: number;
  name: string;
  generic_name: string;
  brand: string;
  manufacturer: string;
  category_id: number;
  barcode: string;
  sku: string;
  dosage_form: string;
  strength: string;
  prescription_required: boolean;
  price: number;
  image_url?: string;
  description: string;
  created_by: number;
  updated_by: number;
  created_at: Date;
  updated_at: Date;
}

export const MedicineRepository = {
  async findAll(limit: number = 20, offset: number = 0): Promise<Medicine[]> {
    const sql = 'SELECT * FROM medicines LIMIT ? OFFSET ?';
    return await query<Medicine>(sql, [limit, offset]);
  },

  async count(): Promise<number> {
    const rows = await query<any>('SELECT COUNT(*) as count FROM medicines');
    return rows[0].count;
  },

  async findByBarcode(barcode: string): Promise<Medicine | null> {
    const sql = 'SELECT * FROM medicines WHERE barcode = ?';
    const rows = await query<Medicine>(sql, [barcode]);
    return rows.length > 0 ? rows[0] : null;
  },

  async findById(id: number): Promise<Medicine | null> {
    const sql = 'SELECT * FROM medicines WHERE id = ?';
    const rows = await query<Medicine>(sql, [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  async search(searchTerm?: string, categoryIds?: number[], prescriptionRequired?: boolean, sort?: string, limit: number = 20, offset: number = 0): Promise<Medicine[]> {
    let sql = 'SELECT * FROM medicines WHERE 1=1';
    const params: any[] = [];

    if (searchTerm) {
      sql += ' AND (name LIKE ? OR generic_name LIKE ? OR brand LIKE ?)';
      const searchPattern = `%${searchTerm}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    if (categoryIds && categoryIds.length > 0) {
      sql += ` AND category_id IN (${categoryIds.map(() => '?').join(', ')})`;
      params.push(...categoryIds);
    }

    if (prescriptionRequired !== undefined) {
      sql += ' AND prescription_required = ?';
      params.push(prescriptionRequired ? 1 : 0);
    }

    // Add Sorting
    switch (sort) {
      case 'price_asc':
        sql += ' ORDER BY price ASC';
        break;
      case 'price_desc':
        sql += ' ORDER BY price DESC';
        break;
      case 'name_asc':
        sql += ' ORDER BY name ASC';
        break;
      case 'name_desc':
        sql += ' ORDER BY name DESC';
        break;
      case 'category':
        sql += ' ORDER BY category_id ASC';
        break;
      default:
        sql += ' ORDER BY created_at DESC';
    }

    sql += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);
    return await query<Medicine>(sql, params);
  },

  async create(medicine: Partial<Medicine>): Promise<number> {
    const sql = `
      INSERT INTO medicines (
        name, generic_name, brand, manufacturer, category_id, 
        barcode, sku, dosage_form, strength, prescription_required, 
        price, image_url, description, created_by, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      medicine.name || "",
      medicine.generic_name || "",
      medicine.brand || "",
      medicine.manufacturer || "",
      medicine.category_id || null,
      medicine.barcode || "",
      medicine.sku || "",
      medicine.dosage_form || "",
      medicine.strength || "",
      medicine.prescription_required ? 1 : 0,
      medicine.price || 0,
      medicine.image_url || null,
      medicine.description || "",
      medicine.created_by || 0,
      medicine.updated_by || 0
    ];
    const result: any = await execute(sql, params);
    return result.insertId;
  },

  async update(id: number, medicine: Partial<Medicine>): Promise<void> {
    const updateFields = Object.keys(medicine).filter(key =>
      key !== 'id' && key !== 'created_at' && medicine[key as keyof Medicine] !== undefined
    );

    if (updateFields.length === 0) return;

    const sql = `UPDATE medicines SET ${updateFields.map(f => `${f} = ?`).join(', ')} WHERE id = ?`;
    const params = [...updateFields.map(f => {
      const val = medicine[f as keyof Medicine];
      if (f === 'prescription_required') return val ? 1 : 0;
      return val;
    }), id];

    await execute(sql, params);
  },

  async delete(id: number): Promise<void> {
    await execute('DELETE FROM medicines WHERE id = ?', [id]);
  }
};
