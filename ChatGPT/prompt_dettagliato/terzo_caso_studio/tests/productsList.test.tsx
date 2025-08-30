import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import ProductsList from "@/pages/ProductsList";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as api from "@/api/products";

describe("ProductsList", () => {
  it("renders table with pagination and filters", async () => {
    vi.spyOn(api, "fetchProducts").mockResolvedValue({
      data: [{ id: 1, name: "Mouse Wireless", sku: "MOUWLS01", price: 24.99, stock: 10 }],
      meta: { currentPage: 1, perPage: 10, total: 1, lastPage: 1 },
    });

    const qc = new QueryClient();
    render(<QueryClientProvider client={qc}><ProductsList /></QueryClientProvider>);

    await waitFor(()=> screen.getByText(/Mouse Wireless/i));
    expect(screen.getByText(/Prodotti/i)).toBeInTheDocument();
  });
});
