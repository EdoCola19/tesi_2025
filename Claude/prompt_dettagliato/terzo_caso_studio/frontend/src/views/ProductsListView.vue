<template>
  <div class="products-container">
    <div class="products-header">
      <h1>Gestione Prodotti</h1>
      <router-link to="/products/new" class="btn btn-primary">
        ➕ Nuovo Prodotto
      </router-link>
    </div>

    <!-- Filtri e Ricerca -->
    <div class="filters-section">
      <div class="filters-row">
        <div class="filter-group">
          <label for="search">Ricerca</label>
          <input
            id="search"
            v-model="filters.q"
            type="text"
            placeholder="Nome o SKU..."
            class="form-control"
            @input="debouncedSearch"
          />
        </div>

        <div class="filter-group">
          <label for="minPrice">Prezzo Min</label>
          <input
            id="minPrice"
            v-model.number="filters.minPrice"
            type="number"
            step="0.01"
            placeholder="0.00"
            class="form-control"
            @input="debouncedSearch"
          />
        </div>

        <div class="filter-group">
          <label for="maxPrice">Prezzo Max</label>
          <input
            id="maxPrice"
            v-model.number="filters.maxPrice"
            type="number"
            step="0.01"
            placeholder="999.99"
            class="form-control"
            @input="debouncedSearch"
          />
        </div>

        <div class="filter-group">
          <label for="perPage">Per Pagina</label>
          <select id="perPage" v-model.number="filters.perPage" class="form-control" @change="handleFiltersChange">
            <option :value="10">10</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
          </select>
        </div>
      </div>

      <div class="filters-actions">
        <button @click="clearFilters" class="btn btn-outline">
          🔄 Reset Filtri
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="loading-state">
      <div class="spinner"></div>
      <p>Caricamento prodotti...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <p>❌ Errore nel caricamento: {{ error.message }}</p>
      <button @click="refetch" class="btn btn-primary">Riprova</button>
    </div>

    <!-- Products Table -->
    <div v-else-if="data" class="table-container">
      <table class="products-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>SKU</th>
            <th>Prezzo</th>
            <th>Stock</th>
            <th>Creato</th>
            <th>Azioni</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in data.data" :key="product.id">
            <td>{{ product.id }}</td>
            <td>{{ product.name }}</td>
            <td><code>{{ product.sku }}</code></td>
            <td class="price">€{{ formatPrice(product.price) }}</td>
            <td :class="{ 'low-stock': product.stock < 10 }">
              {{ product.stock }}
            </td>
            <td>{{ formatDate(product.createdAt) }}</td>
            <td class="actions">
              <router-link
                :to="`/products/${product.id}/edit`"
                class="btn btn-sm btn-outline"
              >
                ✏️ Modifica
              </router-link>
              <button
                @click="handleDelete(product)"
                class="btn btn-sm btn-danger"
                :disabled="deleteLoading"
              >
                🗑️ Elimina
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Empty State -->
      <div v-if="data.data.length === 0" class="empty-state">
        <p>Nessun prodotto trovato con i filtri correnti.</p>
      </div>

      <!-- Pagination -->
      <div v-if="data.pagination.totalPages > 1" class="pagination">
        <button
          @click="goToPage(data.pagination.page - 1)"
          :disabled="!data.pagination.hasPrevPage"
          class="btn btn-outline"
        >
          ← Precedente
        </button>

        <span class="pagination-info">
          Pagina {{ data.pagination.page }} di {{ data.pagination.totalPages }}
          ({{ data.pagination.totalItems }} prodotti totali)
        </span>

        <button
          @click="goToPage(data.pagination.page + 1)"
          :disabled="!data.pagination.hasNextPage"
          class="btn btn-outline"
        >
          Successiva →
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue';
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import { useRouter } from 'vue-router';
import api from '@/api/axios';
import { debounce } from 'lodash-es';

interface Product {
  id: number;
  name: string;
  sku: string;
  price: string;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

interface ProductsResponse {
  data: Product[];
  pagination: {
    page: number;
    perPage: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// State
const filters = reactive({
  q: '',
  minPrice: undefined as number | undefined,
  maxPrice: undefined as number | undefined,
  page: 1,
  perPage: 10,
});

const queryClient = useQueryClient();
const router = useRouter();
const deleteLoading = ref(false);

// Query for products
const { data, error, isLoading, refetch } = useQuery({
  queryKey: ['products', filters],
  queryFn: async (): Promise<ProductsResponse> => {
    const params = new URLSearchParams();

    if (filters.q) params.set('q', filters.q);
    if (filters.minPrice) params.set('minPrice', filters.minPrice.toString());
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice.toString());
    params.set('page', filters.page.toString());
    params.set('perPage', filters.perPage.toString());

    const response = await api.get(`/products?${params.toString()}`);
    return response.data;
  },
  staleTime: 30000, // 30 secondi
});

// Delete mutation
const deleteMutation = useMutation({
  mutationFn: async (productId: number) => {
    await api.delete(`/products/${productId}`);
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['products'] });
  },
});

// Methods
const debouncedSearch = debounce(() => {
  filters.page = 1; // Reset alla prima pagina
}, 500);

const handleFiltersChange = () => {
  filters.page = 1; // Reset alla prima pagina
};

const clearFilters = () => {
  filters.q = '';
  filters.minPrice = undefined;
  filters.maxPrice = undefined;
  filters.page = 1;
  filters.perPage = 10;
};

const goToPage = (page: number) => {
  filters.page = page;
};

const handleDelete = async (product: Product) => {
  if (!confirm(`Sei sicuro di voler eliminare "${product.name}"?`)) {
    return;
  }

  try {
    deleteLoading.value = true;
    await deleteMutation.mutateAsync(product.id);
  } catch (error) {
    console.error('Delete error:', error);
    alert('Errore durante l\'eliminazione');
  } finally {
    deleteLoading.value = false;
  }
};

const formatPrice = (price: string) => {
  return parseFloat(price).toFixed(2);
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('it-IT');
};
</script>

<style scoped>
.products-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.products-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.products-header h1 {
  color: #004080;
  margin: 0;
}

.filters-section {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.filters-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.filter-group label {
  display: block;
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #333;
}

.form-control {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
}

.form-control:focus {
  outline: none;
  border-color: #004080;
  box-shadow: 0 0 0 2px rgba(0, 64, 128, 0.1);
}

.filters-actions {
  text-align: right;
}

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  overflow: hidden;
}

.products-table {
  width: 100%;
  border-collapse: collapse;
}

.products-table th,
.products-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.products-table th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #333;
}

.products-table tr:hover {
  background-color: #f8f9fa;
}

.price {
  font-weight: 600;
  color: #28a745;
}

.low-stock {
  color: #dc3545;
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  text-decoration: none;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-block;
  text-align: center;
}

.btn-primary {
  background: #004080;
  color: white;
}

.btn-primary:hover {
  background: #003366;
}

.btn-outline {
  background: white;
  color: #004080;
  border: 1px solid #004080;
}

.btn-outline:hover {
  background: #004080;
  color: white;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-danger:hover {
  background: #c82333;
}

.btn-sm {
  padding: 0.25rem 0.5rem;
  font-size: 0.875rem;
}

.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 3rem;
  color: #666;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #004080;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
}

.pagination-info {
  font-size: 0.9rem;
  color: #666;
}

@media (max-width: 768px) {
  .products-container {
    padding: 1rem;
  }

  .products-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .filters-row {
    grid-template-columns: 1fr;
  }

  .products-table {
    font-size: 0.875rem;
  }

  .actions {
    flex-direction: column;
  }

  .pagination {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>