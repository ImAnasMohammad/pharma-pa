import { NextRequest, NextResponse } from "next/server";
import { UserRepository } from "@/repositories/user.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || !['Admin', 'Manager', 'Employee'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const customers = await UserRepository.findAllCustomers();
    return NextResponse.json(customers);
  } catch (error: any) {
    console.error("Fetch customers error:", error);
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || !['Admin', 'Manager', 'Employee'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, phone, email } = await req.json();
    if (!name || !phone) {
      return NextResponse.json({ error: 'Name and Phone are required' }, { status: 400 });
    }

    // Default email if not provided
    const userEmail = email || `${phone}@pharma.temp`;

    const userId = await UserRepository.create({
      name,
      phone,
      email: userEmail,
      role_name: 'Customer'
    });

    return NextResponse.json({ id: userId, name, phone, email: userEmail }, { status: 201 });
  } catch (error: any) {
    console.error("Create customer error:", error);
    return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
  }
}
