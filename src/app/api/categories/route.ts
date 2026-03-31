import { NextRequest, NextResponse } from 'next/server';
import { CategoryService } from '@/services/category.service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { uploadImage } from '@/lib/upload';

export async function GET(req: NextRequest) {
  try {
    const tree = await CategoryService.getCategoryTree();
    return NextResponse.json(tree);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    console.log('--- Category Upload Started ---');
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    
    if (!session || (role !== 'Admin' && role !== 'Manager' && role !== 'Employee')) {
      console.log('Permission Denied (Categories):', role);
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const formData = await req.formData();
    console.log('Category FormData Keys:', Array.from(formData.keys()));

    const name = formData.get('name') as string;
    const parent_id_str = formData.get('parent_id') as string;
    const parent_id = (parent_id_str && parent_id_str !== 'null' && parent_id_str !== 'undefined') ? parseInt(parent_id_str) : null;
    const description = formData.get('description') as string;
    const image = formData.get('image');

    console.log('Category Name:', name, 'Has Image:', !!image);

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    let image_url = null;
    if (image && image instanceof File) {
      console.log('Uploading Category Image:', image.name, image.type, image.size);
      image_url = await uploadImage(image, 'images/categories');
      console.log('Generated Category Image URL:', image_url);
    }

    const userId = parseInt((session.user as any).id);
    const categoryId = await CategoryService.createCategory(userId, {
      name,
      parent_id,
      description,
      image_url: image_url || undefined
    });

    console.log('Category Created with ID:', categoryId);

    return NextResponse.json({ id: categoryId, message: 'Category created successfully' }, { status: 201 });
  } catch (error: any) {
    console.error('CRITICAL: Category Creation Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create category' }, { status: 500 });
  }
}
