import { apiClient } from '@/lib/api/client';

export interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface CategoriesResponse {
  status: number;
  message: string;
  data: Category[];
}

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<CategoriesResponse>('/categories');

  return data.data;
}
