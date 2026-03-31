import { NextRequest, NextResponse } from "next/server";
import { OrderRepository } from "@/repositories/order.repository";
import { DeliveryRepository } from "@/repositories/delivery.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { v4 as uuidv4 } from 'uuid';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session: any = await getServerSession(authOptions);
    if (!session || !['Admin', 'Manager', 'Employee'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { delivery_partner_id } = await req.json();
    if (!delivery_partner_id) {
      return NextResponse.json({ error: 'Delivery partner ID is required' }, { status: 400 });
    }

    const order = await OrderRepository.findById(parseInt(id));
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Initialize shipment
    const shipmentData = {
      order_id: parseInt(id),
      delivery_partner_id,
      tracking_id: `TRK-${uuidv4().substring(0, 8).toUpperCase()}`,
      awb_code: `AWB-${Math.floor(Math.random() * 1000000)}`,
      status: 'pending'
    };

    await DeliveryRepository.createShipment(shipmentData);

    // Update order status to shipped
    await OrderRepository.updateStatus(parseInt(id), 'shipped');

    return NextResponse.json({ 
      message: 'Order assigned to delivery partner successfully',
      tracking_id: shipmentData.tracking_id
    });

  } catch (error: any) {
    console.error('Ship order error:', error);
    return NextResponse.json({ error: 'Failed to initiate shipment' }, { status: 500 });
  }
}
