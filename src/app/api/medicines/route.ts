import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { MedicineRepository } from "@/repositories/medicine.repository";
import { uploadImage } from "@/lib/upload";

export async function POST(req: NextRequest) {
  try {
    console.log('--- Medicine Upload Started ---');
    const session: any = await getServerSession(authOptions);
    const role = session?.user?.role;

    // Permission Check
    const canManage = role === 'Admin' || role === 'Manager' || role === 'Employee';
    if (!canManage) {
      console.log('Permission Denied:', role);
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    console.log('FormData Keys:', Array.from(formData.keys()));

    const name = formData.get('name') as string;
    const price = formData.get('price') as string;
    const image = formData.get('image');

    console.log('Name:', name, 'Price:', price, 'Has Image:', !!image);

    // Basic validation
    if (!name || !price) {
      return NextResponse.json({ error: 'Name and Price are required' }, { status: 400 });
    }

    let image_url = null;
    if (image && image instanceof File) {
      console.log('Uploading Image:', image.name, image.type, image.size);
      image_url = await uploadImage(image, 'images/medicines');
      console.log('Generated Image URL:', image_url);
    }

    const medicineId = await MedicineRepository.create({
      name,
      generic_name: formData.get('generic_name') as string,
      brand: formData.get('brand') as string,
      manufacturer: formData.get('manufacturer') as string,
      category_id: formData.get('category_id') ? parseInt(formData.get('category_id') as string) : undefined,
      barcode: formData.get('barcode') as string,
      sku: formData.get('sku') as string,
      dosage_form: formData.get('dosage_form') as string,
      strength: formData.get('strength') as string,
      prescription_required: formData.get('prescription_required') === 'true',
      price: parseFloat(price),
      description: formData.get('description') as string,
      image_url: image_url || undefined,
      created_by: parseInt(session.user.id),
      updated_by: parseInt(session.user.id)
    });

    console.log('Medicine Created with ID:', medicineId);

    return NextResponse.json({
      success: true,
      id: medicineId,
      message: 'Medicine added successfully'
    });

  } catch (error: any) {
    console.error('CRITICAL: Error creating medicine:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '12');
    const offset = parseInt(searchParams.get('offset') || '0');
    const search = searchParams.get('search') || undefined;
    const categoryQuery = searchParams.get('category');
    const categoryIds = categoryQuery ? categoryQuery.split(',').map(id => parseInt(id)).filter(id => !isNaN(id)) : undefined;
    const sort = searchParams.get('sort') || undefined;
    const prescriptionRequired = searchParams.get('prescriptionRequired') === 'true' ? true : 
                                 searchParams.get('prescriptionRequired') === 'false' ? false : undefined;

    const medicines = await MedicineRepository.search(search, categoryIds, prescriptionRequired, sort, limit, offset);

    return NextResponse.json(medicines);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch medicines' }, { status: 500 });
  }
}
