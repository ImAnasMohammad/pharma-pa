import { CategoryRepository, Category } from '@/repositories/category.repository';
import { AuditService } from './audit.service';

export interface CategoryTreeNode extends Category {
  children?: CategoryTreeNode[];
}

export const CategoryService = {
  async getCategoryTree(): Promise<CategoryTreeNode[]> {
    const allCategories = await CategoryRepository.findAll();
    const categoryMap: { [key: number]: CategoryTreeNode } = {};
    const tree: CategoryTreeNode[] = [];

    allCategories.forEach(cat => {
      categoryMap[cat.id] = { ...cat, children: [] };
    });

    allCategories.forEach(cat => {
      if (cat.parent_id && categoryMap[cat.parent_id]) {
        categoryMap[cat.parent_id].children?.push(categoryMap[cat.id]);
      } else {
        tree.push(categoryMap[cat.id]);
      }
    });

    return tree;
  },

  async createCategory(userId: number, categoryData: Partial<Category>) {
    const categoryId = await CategoryRepository.create(categoryData);
    await AuditService.log(userId, 'CREATE', 'category', categoryId);
    return categoryId;
  },

  async updateCategory(userId: number, id: number, categoryData: Partial<Category>) {
    await CategoryRepository.update(id, categoryData);
    await AuditService.log(userId, 'UPDATE', 'category', id, JSON.stringify(categoryData));
  },

  async deleteCategory(userId: number, id: number) {
    await CategoryRepository.delete(id);
    await AuditService.log(userId, 'DELETE', 'category', id);
  }
};
