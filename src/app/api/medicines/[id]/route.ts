import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { MedicineRepository } from "@/repositories/medicine.repository";
import { uploadImage } from "@/lib/upload";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session: any = await getServerSession(authOptions);
    
    const allowedRoles = ['Admin', 'Manager'];
    if (!session || !allowedRoles.includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const formData = await req.formData();
    const updateData: any = {};

    const fields = [
      'name', 'generic_name', 'brand', 'manufacturer', 'category_id', 
      'barcode', 'sku', 'dosage_form', 'strength', 'prescription_required', 
      'price', 'description'
    ];

    fields.forEach(field => {
      const val = formData.get(field);
      if (val !== null) {
        if (field === 'category_id') updateData[field] = parseInt(val as string);
        else if (field === 'price') updateData[field] = parseFloat(val as string);
        else if (field === 'prescription_required') updateData[field] = val === 'true';
        else updateData[field] = val as string;
      }
    });

    const image = formData.get('image');
    if (image && image instanceof File) {
      const uploadedUrl = await uploadImage(image, 'medicines');
      if (uploadedUrl) {
        updateData.image_url = uploadedUrl;
      }
    }

    await MedicineRepository.update(parseInt(id), updateData);
    
    return NextResponse.json({ message: "Medicine updated successfully" });
  } catch (error: any) {
    console.error("Update medicine error:", error);
    return NextResponse.json({ error: "Failed to update medicine" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session: any = await getServerSession(authOptions);
    
    const allowedRoles = ['Admin', 'Manager'];
    if (!session || !allowedRoles.includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await MedicineRepository.delete(parseInt(id));
    
    return NextResponse.json({ message: "Medicine deleted successfully" });
  } catch (error: any) {
    console.error("Delete medicine error:", error);
    return NextResponse.json({ error: "Failed to delete medicine" }, { status: 500 });
  }
}
