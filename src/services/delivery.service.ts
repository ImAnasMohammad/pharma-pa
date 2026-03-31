export interface ShipmentDetails {
  orderId: string;
  customerName: string;
  address: string;
  phoneNumber: string;
  weight?: number;
}

export interface TrackingInfo {
  status: string;
  trackingId: string;
  estimatedDelivery?: Date;
  history: { status: string; timestamp: Date; location?: string }[];
}

export interface DeliveryPartner {
  name: string;
  createShipment(details: ShipmentDetails): Promise<{ trackingId: string; courierName: string }>;
  trackShipment(trackingId: string): Promise<TrackingInfo>;
  cancelShipment(trackingId: string): Promise<boolean>;
}

export class DeliveryService {
  private partners: Map<string, DeliveryPartner> = new Map();

  registerPartner(id: string, partner: DeliveryPartner) {
    this.partners.set(id, partner);
  }

  async createShipment(partnerId: string, details: ShipmentDetails) {
    const partner = this.partners.get(partnerId);
    if (!partner) throw new Error(`Delivery partner ${partnerId} not found`);
    return await partner.createShipment(details);
  }

  async getTracking(partnerId: string, trackingId: string) {
    const partner = this.partners.get(partnerId);
    if (!partner) throw new Error(`Delivery partner ${partnerId} not found`);
    return await partner.trackShipment(trackingId);
  }
}

export const deliveryService = new DeliveryService();

// Mock implemention for Shiprocket
const shiprocketPartner: DeliveryPartner = {
  name: 'Shiprocket',
  async createShipment(details) {
    console.log(`Creating Shiprocket shipment for order ${details.orderId}`);
    return { trackingId: `SR-${Math.random().toString(36).substr(2, 9).toUpperCase()}`, courierName: 'Shiprocket' };
  },
  async trackShipment(trackingId) {
    return {
      status: 'In Transit',
      trackingId,
      history: [{ status: 'Dispatched', timestamp: new Date() }]
    };
  },
  async cancelShipment(trackingId) {
    return true;
  }
};

deliveryService.registerPartner('shiprocket', shiprocketPartner);
