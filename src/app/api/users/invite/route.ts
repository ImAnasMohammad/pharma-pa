import { NextRequest, NextResponse } from "next/server";
import { UserRepository } from "@/repositories/user.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { sendMail } from "@/lib/email";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { email, name, role_name, branch_id } = await req.json();

    if (!email || !name) {
      return NextResponse.json({ error: 'Email and Name are required' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await UserRepository.findByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    // Generate random 8-character password
    const tempPassword = crypto.randomBytes(4).toString('hex'); // 8 hex chars
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    // Create user
    const userId = await UserRepository.create({
      name,
      email,
      role_name: role_name || 'Employee',
      password_hash: passwordHash
    });

    // Update branch if provided
    if (branch_id) {
       await UserRepository.updateProfile(userId, { branch_id: parseInt(branch_id) });
    }

    // Send invitation email
    const subject = "Invitation to Pharma Management System";
    const text = `Hello ${name},\n\nYou have been invited to the Pharma Management System.\n\nYour temporary password is: ${tempPassword}\n\nPlease log in at http://localhost:3000/login and change your password immediately.\n\nBest regards,\nAdmin Team`;
    
    await sendMail(email, subject, text);

    return NextResponse.json({ message: 'Invitation sent successfully', userId });
  } catch (error: any) {
    console.error("Invite error:", error);
    return NextResponse.json({ error: 'Failed to send invitation' }, { status: 500 });
  }
}
