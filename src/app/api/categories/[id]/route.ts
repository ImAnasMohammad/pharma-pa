import { NextRequest, NextResponse } from 'next/server';
import { CategoryService } from '@/services/category.service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { uploadImage } from '@/lib/upload';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: categoryId } = await params;
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const id = parseInt(categoryId);
    const formData = await req.formData();
    
    const name = formData.get('name') as string | null;
    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }
    const parent_id_str = formData.get('parent_id') as string | null;
    const parent_id = (parent_id_str && parent_id_str !== 'null' && parent_id_str !== 'undefined') ? parseInt(parent_id_str) : null;
    const description = (formData.get('description') as string | null) || '';
    const image = formData.get('image');
    let image_url = formData.get('image_url') as string | null;

    if (image && image instanceof File) {
      image_url = await uploadImage(image, 'images/categories');
    }

    const userId = parseInt((session.user as any).id);
    await CategoryService.updateCategory(userId, id, {
      name,
      parent_id,
      description,
      image_url: image_url || undefined
    });

    return NextResponse.json({ message: 'Category updated successfully' });
  } catch (error: any) {
    console.error('Category Update Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: categoryId } = await params;
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const id = parseInt(categoryId);
    const userId = parseInt((session.user as any).id);
    
    await CategoryService.deleteCategory(userId, id);

    return NextResponse.json({ message: 'Category deleted successfully' });
  } catch (error: any) {
    console.error('Category Deletion Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete category' }, { status: 500 });
  }
}
