import { query, execute } from '@/lib/db';

export interface DeliveryPartner {
  id: number;
  name: string;
  api_key?: string;
  api_secret?: string;
  is_active: boolean;
}

export interface Shipment {
  id: number;
  order_id: number;
  delivery_partner_id: number;
  tracking_id: string;
  awb_code: string;
  status: string;
}

export const DeliveryRepository = {
  async findAllPartners(includeInactive = false): Promise<DeliveryPartner[]> {
    const sql = includeInactive 
      ? 'SELECT * FROM delivery_partners' 
      : 'SELECT * FROM delivery_partners WHERE is_active = TRUE';
    return await query<DeliveryPartner>(sql);
  },

  async findPartnerById(id: number): Promise<DeliveryPartner | null> {
    const rows = await query<DeliveryPartner>('SELECT * FROM delivery_partners WHERE id = ?', [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  async createPartner(partner: Partial<DeliveryPartner>): Promise<number> {
    const sql = `
      INSERT INTO delivery_partners (name, api_key, api_secret, is_active)
      VALUES (?, ?, ?, ?)
    `;
    const params = [
      partner.name || "",
      partner.api_key || null,
      partner.api_secret || null,
      partner.is_active ?? true
    ];
    const result: any = await execute(sql, params);
    return result.insertId;
  },

  async updatePartner(id: number, partner: Partial<DeliveryPartner>): Promise<void> {
    const updateFields = Object.keys(partner).filter(key => 
      key !== 'id' && partner[key as keyof DeliveryPartner] !== undefined
    );
    
    if (updateFields.length === 0) return;

    const sql = `UPDATE delivery_partners SET ${updateFields.map(f => `${f} = ?`).join(', ')} WHERE id = ?`;
    const params = [...updateFields.map(f => partner[f as keyof DeliveryPartner]), id];
    
    await execute(sql, params);
  },

  async deletePartner(id: number): Promise<void> {
    await execute('DELETE FROM delivery_partners WHERE id = ?', [id]);
  },

  async createShipment(shipment: Partial<Shipment>): Promise<number> {
    const sql = `
      INSERT INTO shipments (order_id, delivery_partner_id, tracking_id, awb_code, status)
      VALUES (?, ?, ?, ?, ?)
    `;
    const params = [
      shipment.order_id, 
      shipment.delivery_partner_id, 
      shipment.tracking_id, 
      shipment.awb_code, 
      shipment.status || 'pending'
    ];
    const result: any = await execute(sql, params);
    return result.insertId;
  },

  async getShipmentByOrder(orderId: number): Promise<Shipment | null> {
    const sql = 'SELECT * FROM shipments WHERE order_id = ?';
    const rows = await query<Shipment>(sql, [orderId]);
    return rows.length > 0 ? rows[0] : null;
  },

  async getPartnerShipmentCount(partnerId: number): Promise<number> {
    const rows = await query<any>('SELECT COUNT(*) as count FROM shipments WHERE delivery_partner_id = ?', [partnerId]);
    return rows[0].count;
  }
};
