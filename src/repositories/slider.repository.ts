import { query, execute } from '@/lib/db';

export interface Slider {
  id: number;
  title: string;
  subtitle: string;
  image_url: string;
  redirect_url: string;
  display_order: number;
  is_active: boolean;
}

export const SliderRepository = {
  async findAll(): Promise<Slider[]> {
    return await query<Slider>('SELECT * FROM sliders ORDER BY display_order ASC');
  },

  async findAllActive(): Promise<Slider[]> {
    return await query<Slider>('SELECT * FROM sliders WHERE is_active = TRUE ORDER BY display_order ASC');
  },

  async create(slider: Partial<Slider>): Promise<number> {
    const sql = `
      INSERT INTO sliders (title, subtitle, image_url, redirect_url, display_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const params = [
      slider.title, slider.subtitle, slider.image_url, 
      slider.redirect_url, slider.display_order ?? 0, slider.is_active ?? true
    ];
    const result: any = await execute(sql, params);
    return result.insertId || result[0]?.insertId;
  },

  async update(id: number, slider: Partial<Slider>): Promise<void> {
    const updateFields = Object.keys(slider).filter(key => 
      ['title', 'subtitle', 'image_url', 'redirect_url', 'display_order', 'is_active'].includes(key) && slider[key as keyof Slider] !== undefined
    );
    
    if (updateFields.length === 0) return;
    
    const sql = `UPDATE sliders SET ${updateFields.map(f => `${f} = ?`).join(', ')} WHERE id = ?`;
    const params = [...updateFields.map(f => slider[f as keyof Slider]), id];
    await execute(sql, params);
  },

  async delete(id: number): Promise<void> {
    await execute('DELETE FROM sliders WHERE id = ?', [id]);
  }
};
