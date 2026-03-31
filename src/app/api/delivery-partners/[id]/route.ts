import { NextRequest, NextResponse } from "next/server";
import { DeliveryRepository } from "@/repositories/delivery.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session: any = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const partner = await DeliveryRepository.findPartnerById(parseInt(id));
    if (!partner) {
      return NextResponse.json({ error: 'Delivery partner not found' }, { status: 404 });
    }

    return NextResponse.json(partner);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch delivery partner' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session: any = await getServerSession(authOptions);
    if (!session || !['Admin', 'Manager'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    await DeliveryRepository.updatePartner(parseInt(id), data);
    return NextResponse.json({ message: 'Delivery partner updated successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update delivery partner' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session: any = await getServerSession(authOptions);
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await DeliveryRepository.deletePartner(parseInt(id));
    return NextResponse.json({ message: 'Delivery partner deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete delivery partner' }, { status: 500 });
  }
}
