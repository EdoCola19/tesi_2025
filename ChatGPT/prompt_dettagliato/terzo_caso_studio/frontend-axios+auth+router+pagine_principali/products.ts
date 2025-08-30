import { api } from "./axios";

export type Product = { id: number; name: string; sku: string; price: number; stock: number; created_at?: string };

export async function fetchProducts(params: {
  q?: string; minPrice?: string; maxPrice?: string; page?: number; perPage?: number;
}) {
  const { data } = await api.get("/api/products", { params });
  return data as { data: Product[]; meta: { currentPage: number; perPage: number; total: number; lastPage: number } };
}

export async function fetchProduct(id: number) {
  const { data } = await api.get(`/api/products/${id}`);
  return data as Product;
}

export async function createProduct(payload: Omit<Product, "id">) {
  const { data } = await api.post("/api/products", payload);
  return data as Product;
}

export async function updateProduct(id: number, payload: Partial<Omit<Product, "id">>) {
  const { data } = await api.put(`/api/products/${id}`, payload);
  return data as Product;
}

export async function deleteProduct(id: number) {
  await api.delete(`/api/products/${id}`);
}
