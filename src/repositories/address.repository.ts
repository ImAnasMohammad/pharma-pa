import { query, execute } from '@/lib/db';

export interface Address {
  id: number;
  user_id: number;
  name: string;
  phone: string;
  email?: string;
  line1: string;
  line2?: string;
  city: string;
  district?: string;
  state: string;
  pincode: string;
  address_type: 'home' | 'office' | 'other';
  is_default: boolean;
  created_at: Date;
  updated_at: Date;
}

export const AddressRepository = {
  async findByUserId(userId: number): Promise<Address[]> {
    return await query<Address>('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC', [userId]);
  },

  async create(address: Partial<Address>): Promise<number> {
    // If setting as default, unset others first
    if (address.is_default) {
      await execute('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [address.user_id]);
    }

    const sql = `
      INSERT INTO addresses (user_id, name, phone, email, line1, line2, city, district, state, pincode, address_type, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      address.user_id,
      address.name,
      address.phone,
      address.email || null,
      address.line1,
      address.line2 || null,
      address.city,
      address.district || null,
      address.state,
      address.pincode,
      address.address_type || 'home',
      address.is_default || false
    ];
    const result: any = await execute(sql, params);
    return result.insertId;
  },

  async update(id: number, userId: number, address: Partial<Address>): Promise<void> {
    if (address.is_default) {
      await execute('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
    }

    const sql = `
      UPDATE addresses SET 
        name = ?, phone = ?, email = ?, line1 = ?, line2 = ?, 
        city = ?, district = ?, state = ?, pincode = ?, 
        address_type = ?, is_default = ?
      WHERE id = ? AND user_id = ?
    `;
    const params = [
      address.name,
      address.phone,
      address.email || null,
      address.line1,
      address.line2 || null,
      address.city,
      address.district || null,
      address.state,
      address.pincode,
      address.address_type,
      address.is_default,
      id,
      userId
    ];
    await execute(sql, params);
  },

  async delete(id: number, userId: number): Promise<void> {
    await execute('DELETE FROM addresses WHERE id = ? AND user_id = ?', [id, userId]);
  },

  async setDefault(id: number, userId: number): Promise<void> {
    await execute('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
    await execute('UPDATE addresses SET is_default = TRUE WHERE id = ? AND user_id = ?', [id, userId]);
  }
};
