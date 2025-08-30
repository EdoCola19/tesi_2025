import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

import HomeView from '@/views/HomeView.vue';
import LoginView from '@/views/LoginView.vue';
import DashboardView from '@/views/DashboardView.vue';
import ProductsListView from '@/views/ProductsListView.vue';
import ProductFormView from '@/views/ProductFormView.vue';

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: {
      title: 'NetFriend - Il Social Network per Tutti',
      requiresAuth: false
    }
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: {
      title: 'Login - NetFriend',
      requiresAuth: false,
      redirectIfAuth: true // Redirect se già autenticato
    }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: {
      title: 'Dashboard - NetFriend',
      requiresAuth: true
    }
  },
  {
    path: '/products',
    name: 'products',
    component: ProductsListView,
    meta: {
      title: 'Prodotti - NetFriend',
      requiresAuth: true
    }
  },
  {
    path: '/products/new',
    name: 'product-create',
    component: ProductFormView,
    meta: {
      title: 'Nuovo Prodotto - NetFriend',
      requiresAuth: true
    }
  },
  {
    path: '/products/:id/edit',
    name: 'product-edit',
    component: ProductFormView,
    meta: {
      title: 'Modifica Prodotto - NetFriend',
      requiresAuth: true
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation guards
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  // Set document title
  if (to.meta.title) {
    document.title = to.meta.title as string;
  }

  // Check authentication requirements
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    // Route richiede auth ma user non è autenticato
    next({
      name: 'login',
      query: { redirect: to.fullPath, message: 'auth_required' }
    });
    return;
  }

  // Redirect se già autenticato (per login page)
  if (to.meta.redirectIfAuth && authStore.isAuthenticated) {
    const redirect = from.query.redirect as string || '/dashboard';
    next(redirect);
    return;
  }

  next();
});

export default router;