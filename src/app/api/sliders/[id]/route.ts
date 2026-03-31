import { NextRequest, NextResponse } from "next/server";
import { SliderRepository } from "@/repositories/slider.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { uploadImage } from "@/lib/upload";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session: any = await getServerSession(authOptions);
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const updateData: any = {};

    const fields = ['title', 'subtitle', 'redirect_url', 'display_order', 'is_active', 'image_url'];
    fields.forEach(field => {
      const val = formData.get(field);
      if (val !== null) {
        if (field === 'display_order') updateData[field] = parseInt(val as string);
        else if (field === 'is_active') updateData[field] = val === 'true';
        else updateData[field] = val as string;
      }
    });

    const image = formData.get('image');
    if (image && image instanceof File) {
      const uploadedUrl = await uploadImage(image, 'sliders');
      if (uploadedUrl) {
        updateData.image_url = uploadedUrl;
      }
    }

    await SliderRepository.update(parseInt(id), updateData);
    return NextResponse.json({ message: "Slider updated successfully" });
  } catch (error: any) {
    console.error("Update slider error:", error);
    return NextResponse.json({ error: "Failed to update slider" }, { status: 500 });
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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await SliderRepository.delete(parseInt(id));
    return NextResponse.json({ message: "Slider deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to delete slider" }, { status: 500 });
  }
}
