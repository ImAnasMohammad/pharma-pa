import { Metadata } from 'next';
import { MedicineRepository } from '@/repositories/medicine.repository';
import { CategoryRepository } from '@/repositories/category.repository';
import AddToCartBtn from '@/components/ecommerce/AddToCartBtn';
import MedicineFilters from '@/components/ecommerce/MedicineFilters';
import WishlistToggle from '@/components/ecommerce/WishlistToggle';
import MedicineInfiniteGrid from '@/components/ecommerce/MedicineInfiniteGrid';

export const metadata: Metadata = {
  title: 'Browse Medicines | PharmaNova',
  description: 'Search and browse thousands of authentic medicines and healthcare products.',
};

export const dynamic = 'force-dynamic';

export default async function MedicinesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const q = resolvedSearchParams.q;
  const categoryId = resolvedSearchParams.category;
  const sort = resolvedSearchParams.sort;
  const prescription = resolvedSearchParams.prescription;
  
  const query = typeof q === 'string' ? q : '';
  const catIds = typeof categoryId === 'string' 
    ? categoryId.split(',').map(id => parseInt(id)).filter(id => !isNaN(id)) 
    : undefined;
  const sortBy = typeof sort === 'string' ? sort : undefined;
  const isPrescription = prescription === 'true' ? true : prescription === 'false' ? false : undefined;
  
  const [medicines, categories] = await Promise.all([
    MedicineRepository.search(query, catIds, isPrescription, sortBy, 12, 0),
    CategoryRepository.findAll()
  ]);

  return (
    <div className="bg-zinc-50/50 min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Filters Sidebar */}
          <aside className="w-full lg:w-72 flex-shrink-0">
            <MedicineFilters categories={categories} />
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
              <div>
                <h1 className="text-4xl font-serif text-zinc-900 mb-2">
                  {query ? `Results for "${query}"` : 'All Medicines'}
                </h1>
                <p className="text-sm font-bold text-zinc-400 uppercase tracking-widest">
                  Explore our curated collection of pharmaceuticals
                </p>
              </div>
            </header>

            <MedicineInfiniteGrid initialMedicines={medicines} />
          </main>
        </div>
      </div>
    </div>
  );
}
