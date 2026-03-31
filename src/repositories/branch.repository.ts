import { query, execute } from '@/lib/db';

export interface Branch {
  id: number;
  name: string;
  address: string;
  phone: string;
  city: string;
  state: string;
  created_at: Date;
}

export const BranchRepository = {
  async findAll(): Promise<Branch[]> {
    return await query<Branch>('SELECT * FROM branches');
  },

  async findById(id: number): Promise<Branch | null> {
    const rows = await query<Branch>('SELECT * FROM branches WHERE id = ?', [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  async create(branch: Partial<Branch>): Promise<number> {
    const sql = 'INSERT INTO branches (name, address, phone, city, state) VALUES (?, ?, ?, ?, ?)';
    const params = [
      branch.name || "", 
      branch.address || "", 
      branch.phone || "", 
      branch.city || "", 
      branch.state || ""
    ];
    const result: any = await execute(sql, params);
    return result.insertId;
  },
 
  async update(id: number, branch: Partial<Branch>): Promise<void> {
    const updateFields = Object.keys(branch).filter(key => 
      key !== 'id' && key !== 'created_at' && branch[key as keyof Branch] !== undefined
    );
    
    if (updateFields.length === 0) return;

    const sql = `UPDATE branches SET ${updateFields.map(f => `${f} = ?`).join(', ')} WHERE id = ?`;
    const params = [...updateFields.map(f => branch[f as keyof Branch]), id];
    
    await execute(sql, params);
  },

  async delete(id: number): Promise<void> {
    await execute('DELETE FROM branches WHERE id = ?', [id]);
  }
};
