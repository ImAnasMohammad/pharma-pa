import { query, execute } from '@/lib/db';

export interface Order {
  id: number;
  user_id: number;
  branch_id: number;
  address_id?: number;
  order_type: 'online' | 'walkin';
  total_amount: number;
  status: string;
  created_by: number;
  created_at: Date;
}

export interface OrderItem {
  id: number;
  order_id: number;
  medicine_id: number;
  quantity: number;
  price: number;
}

export const OrderRepository = {
  async createOrder(order: Partial<Order>): Promise<number> {
    const sql = `
      INSERT INTO orders (user_id, address_id, branch_id, order_type, total_amount, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const result: any = await execute(sql, [
      order.user_id || null, 
      order.address_id || null,
      order.branch_id ?? 1, 
      order.order_type || 'online',
      order.total_amount || 0, 
      order.status || 'pending', 
      order.created_by || order.user_id || null
    ]);
    return result.insertId;
  },

  async addOrderItems(orderId: number, items: Partial<OrderItem>[]) {
    // Note: Batch insert is better, but this depends on query builder support for '?'
    // For now using multiple executes or a handled query
    const sql = 'INSERT INTO order_items (order_id, medicine_id, quantity, price) VALUES (?, ?, ?, ?)';
    for (const item of items) {
      await execute(sql, [orderId, item.medicine_id, item.quantity, item.price]);
    }
  },

  async findByBranch(branchId: number): Promise<Order[]> {
    return await query<Order>('SELECT * FROM orders WHERE branch_id = ? ORDER BY created_at DESC', [branchId]);
  },

  async findById(id: number): Promise<any | null> {
    const sql = `
      SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone, 
             b.name as branch_name, b.address as branch_address, b.phone as branch_phone,
             a.name as shipping_name, a.phone as shipping_phone, a.line1, a.line2, 
             a.state, a.district, a.pincode, a.address_type
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN branches b ON o.branch_id = b.id
      LEFT JOIN addresses a ON o.address_id = a.id
      WHERE o.id = ?
    `;
    const rows = await query<any>(sql, [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  async findItemsByOrderId(orderId: number): Promise<any[]> {
    const sql = `
      SELECT oi.*, m.name as medicine_name, m.image_url, m.sku
      FROM order_items oi
      LEFT JOIN medicines m ON oi.medicine_id = m.id
      WHERE oi.order_id = ?
    `;
    return await query(sql, [orderId]);
  },

  async findAll(limit: number = 50, offset: number = 0): Promise<any[]> {
    const sql = `
      SELECT o.*, u.name as customer_name, b.name as branch_name
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN branches b ON o.branch_id = b.id
      ORDER BY o.created_at DESC
      LIMIT ? OFFSET ?
    `;
    return await query(sql, [limit, offset]);
  },

  async findUnassignedOnlineOrders(): Promise<any[]> {
     const sql = `
      SELECT o.*, u.name as customer_name, b.name as branch_name
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN branches b ON o.branch_id = b.id
      WHERE o.branch_id IS NULL AND o.order_type = 'online'
      ORDER BY o.created_at DESC
    `;
    return await query(sql);
  },

  async count(): Promise<number> {
    const rows = await query<any>('SELECT COUNT(*) as count FROM orders');
    return rows[0].count;
  },

  async getDailyOrders(): Promise<{ date: string; count: number }[]> {
    const sql = `
      SELECT DATE(created_at) as date, COUNT(*) as count 
      FROM orders 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;
    return await query(sql);
  },

  async updateStatus(id: number, status: string) {
    return await execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  }
};
