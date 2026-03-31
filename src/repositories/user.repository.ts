import { query, execute } from '@/lib/db';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  password_hash?: string;
  role_id: number;
  role_name?: string;
  branch_id?: number | null;
  google_id?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  permissions?: string[];
}

export const UserRepository = {
  async findByEmail(email: string): Promise<User | null> {
    const sql = `
      SELECT u.*, r.name as role_name 
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.email = ?
    `;
    const rows = await query<any>(sql, [email]);
    if (rows.length === 0) return null;
    
    const user = rows[0];
    user.permissions = await this.getPermissions(user.role_id);
    return user;
  },

  async findByGoogleId(googleId: string): Promise<User | null> {
    const sql = `
      SELECT u.*, r.name as role_name 
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.google_id = ?
    `;
    const rows = await query<any>(sql, [googleId]);
    if (rows.length === 0) return null;
    
    const user = rows[0];
    user.permissions = await this.getPermissions(user.role_id);
    return user;
  },

  async getPermissions(roleId: number): Promise<string[]> {
    const sql = `
      SELECT p.name 
      FROM permissions p
      JOIN role_permissions rp ON p.id = rp.permission_id
      WHERE rp.role_id = ?
    `;
    const rows = await query<any>(sql, [roleId]);
    return rows.map(r => r.name);
  },

  async create(userData: { 
    name: string; 
    email: string; 
    google_id?: string; 
    role_name?: string;
    phone?: string;
    password_hash?: string;
  }): Promise<number> {
    const roleName = userData.role_name || 'Customer';
    const roles = await query<any>('SELECT id FROM roles WHERE name = ?', [roleName]);
    const roleId = roles.length > 0 ? roles[0].id : null;

    const sql = `
      INSERT INTO users (name, email, google_id, role_id, phone, password_hash, is_active)
      VALUES (?, ?, ?, ?, ?, ?, TRUE)
    `;
    const result: any = await execute(sql, [
      userData.name, 
      userData.email, 
      userData.google_id || null, 
      roleId,
      userData.phone || null,
      userData.password_hash || null
    ]);
    return result.insertId;
  },

  async updateGoogleId(userId: number, googleId: string): Promise<void> {
    const sql = 'UPDATE users SET google_id = ? WHERE id = ?';
    await execute(sql, [googleId, userId]);
  },

  async findAllStaff(): Promise<User[]> {
    const sql = `
      SELECT u.*, r.name as role_name, b.name as branch_name
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      LEFT JOIN branches b ON u.branch_id = b.id
      WHERE r.name IN ('Admin', 'Manager', 'Employee')
      ORDER BY u.created_at DESC
    `;
    return await query<User>(sql);
  },

  async countStaff(): Promise<number> {
    const sql = `
      SELECT COUNT(*) as count 
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE r.name IN ('Admin', 'Manager', 'Employee')
    `;
    const rows = await query<any>(sql);
    return rows[0].count;
  },

  async updatePassword(userId: number, passwordHash: string): Promise<void> {
    const sql = 'UPDATE users SET password_hash = ? WHERE id = ?';
    await execute(sql, [passwordHash, userId]);
  },

  async updateProfile(userId: number, data: Partial<User>): Promise<void> {
    const updateFields = Object.keys(data).filter(key => 
      ['name', 'email', 'phone', 'role_id', 'branch_id', 'is_active'].includes(key) && data[key as keyof User] !== undefined
    );
    
    if (updateFields.length === 0) return;

    const sql = `UPDATE users SET ${updateFields.map(f => `${f} = ?`).join(', ')} WHERE id = ?`;
    const params = [...updateFields.map(f => data[f as keyof User]), userId];
    
    await execute(sql, params);
  },

  async findAllCustomers(): Promise<any[]> {
    const sql = `
      SELECT u.id, u.name, u.email, u.phone, u.created_at, u.is_active,
             COUNT(CASE WHEN o.order_type = 'walkin' THEN 1 END) as walkin_count,
             COUNT(CASE WHEN o.order_type = 'online' THEN 1 END) as online_count,
             MAX(o.created_at) as last_order
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id
      JOIN roles r ON u.role_id = r.id
      WHERE r.name = 'Customer'
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `;
    return await query<any>(sql);
  },

  async getRoleIdByName(roleName: string): Promise<number | null> {
    const roles = await query<any>('SELECT id FROM roles WHERE name = ?', [roleName]);
    return roles.length > 0 ? roles[0].id : null;
  },

  async deleteUser(userId: number): Promise<void> {
    await execute('DELETE FROM users WHERE id = ?', [userId]);
  }
};
