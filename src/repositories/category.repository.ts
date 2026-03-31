import { query, execute } from '@/lib/db';

export interface Category {
  id: number;
  name: string;
  parent_id: number | null;
  description: string;
  image_url?: string;
  created_at: Date;
}

export const CategoryRepository = {
  async findAll(): Promise<Category[]> {
    return await query<Category>('SELECT * FROM categories');
  },

  async findRootCategories(): Promise<Category[]> {
    return await query<Category>('SELECT * FROM categories WHERE parent_id IS NULL');
  },

  async findSubcategories(parentId: number): Promise<Category[]> {
    return await query<Category>('SELECT * FROM categories WHERE parent_id = ?', [parentId]);
  },

  async create(category: Partial<Category>): Promise<number> {
    const sql = 'INSERT INTO categories (name, parent_id, description, image_url) VALUES (?, ?, ?, ?)';
    const params = [category.name, category.parent_id || null, category.description, category.image_url];
    const result: any = await execute(sql, params);
    return result.insertId;
  },

  async findById(id: number): Promise<Category | null> {
    const rows = await query<Category>('SELECT * FROM categories WHERE id = ?', [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  async update(id: number, category: Partial<Category>): Promise<void> {
    const sql = 'UPDATE categories SET name = ?, parent_id = ?, description = ?, image_url = ? WHERE id = ?';
    const params = [
      category.name, 
      category.parent_id || null, 
      category.description, 
      category.image_url,
      id
    ];
    await execute(sql, params);
  },

  async delete(id: number): Promise<void> {
    await execute('DELETE FROM categories WHERE id = ?', [id]);
  }
};
