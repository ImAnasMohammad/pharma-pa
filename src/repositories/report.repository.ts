import { query } from '@/lib/db';

export const ReportRepository = {
  async getSalesOverview() {
    // Current month sales vs Previous month
    const sql = `
      SELECT 
        COALESCE(SUM(CASE WHEN MONTH(created_at) = MONTH(CURRENT_DATE()) AND YEAR(created_at) = YEAR(CURRENT_DATE()) THEN total_amount ELSE 0 END), 0) as current_month_revenue,
        COALESCE(COUNT(CASE WHEN MONTH(created_at) = MONTH(CURRENT_DATE()) AND YEAR(created_at) = YEAR(CURRENT_DATE()) THEN id ELSE NULL END), 0) as current_month_orders,
        COALESCE(SUM(CASE WHEN MONTH(created_at) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) AND YEAR(created_at) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) THEN total_amount ELSE 0 END), 0) as prev_month_revenue
      FROM orders
      WHERE status != 'Cancelled'
    `;
    const result: any = await query(sql);
    return result[0];
  },

  async getInventoryStats() {
    const sql = `
      SELECT 
        (SELECT COUNT(*) FROM medicines) as total_medicines,
        (SELECT COUNT(*) FROM (
          SELECT m.id 
          FROM medicines m 
          LEFT JOIN inventory i ON m.id = i.medicine_id 
          GROUP BY m.id 
          HAVING COALESCE(SUM(i.quantity), 0) <= 10
        ) as low_stock_medicines) as low_stock_count,
        (SELECT COUNT(DISTINCT medicine_id) 
         FROM medicine_batches 
         WHERE expiry_date BETWEEN CURRENT_DATE() AND DATE_ADD(CURRENT_DATE(), INTERVAL 3 MONTH)
         AND quantity > 0
        ) as expiring_soon_count
    `;
    const result: any = await query(sql);
    return result[0];
  },

  async getCustomerGrowth() {
    const sql = `
      SELECT 
        COUNT(*) as total_customers,
        COUNT(CASE WHEN created_at >= DATE_SUB(CURRENT_DATE(), INTERVAL 30 DAY) THEN 1 ELSE NULL END) as new_customers_30d
      FROM users 
      WHERE role_id = (SELECT id FROM roles WHERE name = 'Customer')
    `;
    const result: any = await query(sql);
    return result[0];
  },

  async getRecentOrderTrends() {
    const sql = `
      SELECT 
        DATE(created_at) as date,
        SUM(total_amount) as revenue,
        COUNT(*) as count
      FROM orders
      WHERE created_at >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY)
        AND status != 'Cancelled'
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;
    return await query(sql);
  },

  async getTopSellingProducts() {
    const sql = `
      SELECT 
        m.name,
        SUM(oi.quantity) as total_sold,
        SUM(oi.quantity * oi.price) as revenue
      FROM order_items oi
      JOIN medicines m ON oi.medicine_id = m.id
      JOIN orders o ON oi.order_id = o.id
      WHERE o.status != 'Cancelled'
      GROUP BY m.id, m.name
      ORDER BY total_sold DESC
      LIMIT 5
    `;
    return await query(sql);
  }
};
