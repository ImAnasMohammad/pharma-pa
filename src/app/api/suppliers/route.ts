import { NextRequest, NextResponse } from "next/server";
import { SupplierRepository } from "@/repositories/supplier.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || !['Admin', 'Manager', 'Employee'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const suppliers = await SupplierRepository.findAll();
    return NextResponse.json(suppliers);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch suppliers' }, { status: 500 });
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

    const id = await SupplierRepository.create(data);
    return NextResponse.json({ id, message: 'Supplier created successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to create supplier' }, { status: 500 });
  }
}
