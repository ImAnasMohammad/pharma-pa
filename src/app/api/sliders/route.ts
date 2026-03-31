import { NextRequest, NextResponse } from "next/server";
import { SliderRepository } from "@/repositories/slider.repository";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { uploadImage } from "@/lib/upload";

export async function GET() {
  try {
    const sliders = await SliderRepository.findAll();
    return NextResponse.json(sliders);
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch sliders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const title = formData.get('title') as string;
    const subtitle = formData.get('subtitle') as string;
    const redirect_url = formData.get('redirect_url') as string;
    const display_order = parseInt(formData.get('display_order') as string || '0');
    const is_active = formData.get('is_active') === 'true';
    const image = formData.get('image');

    let image_url = formData.get('image_url') as string;

    if (image && image instanceof File) {
      const uploadedUrl = await uploadImage(image, 'sliders');
      if (uploadedUrl) {
        image_url = uploadedUrl;
      }
    }

    if (!image_url) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    const id = await SliderRepository.create({
      title,
      subtitle,
      image_url,
      redirect_url,
      display_order,
      is_active
    });

    return NextResponse.json({ id, message: "Slider created successfully" });
  } catch (error: any) {
    console.error("Create slider error:", error);
    return NextResponse.json({ error: "Failed to create slider" }, { status: 500 });
  }
}
