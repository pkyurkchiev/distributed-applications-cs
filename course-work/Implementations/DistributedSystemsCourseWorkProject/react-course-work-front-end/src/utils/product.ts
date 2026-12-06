export interface Product {
  id: number;
  name: string;
  brand: string;
  category: string;
  description?: string;
  price: number;
  isActive: boolean;
  isDeleted: boolean;
  specifications?: Record<string, string>;
}