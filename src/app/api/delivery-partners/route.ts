import { NextRequest, NextResponse } from "next/server";
import { DeliveryRepository } from "@/repositories/delivery.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get('includeInactive') === 'true';

    const partners = await DeliveryRepository.findAllPartners(includeInactive);
    // Add shipment counts (simplified for now)
    const partnersWithStats = await Promise.all(partners.map(async (p) => ({
      ...p,
      shipment_count: await DeliveryRepository.getPartnerShipmentCount(p.id)
    })));

    return NextResponse.json(partnersWithStats);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch delivery partners' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || !['Admin', 'Manager'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    if (!data.name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const id = await DeliveryRepository.createPartner(data);
    return NextResponse.json({ id, message: 'Delivery partner created successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to create delivery partner' }, { status: 500 });
  }
}
