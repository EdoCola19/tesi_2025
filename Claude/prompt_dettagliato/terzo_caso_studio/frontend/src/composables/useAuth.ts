import { ref, computed } from 'vue';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import api from '@/api/axios';
import { useAuthStore } from '@/stores/auth';

interface User {
  id: number;
  email: string;
  name: string;
  createdAt: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  message: string;
  user: User;
  token: string;
}

export const useAuth = () => {
  const authStore = useAuthStore();
  const queryClient = useQueryClient();

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials): Promise<LoginResponse> => {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    },
    onSuccess: (data) => {
      // Salva token e user nello store
      authStore.setAuth(data.token, data.user);

      // Invalida e refetch delle query user
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    onError: (error: any) => {
      console.error('Login failed:', error);
    },
  });

  // User query (per bootstrap app e verifica token)
  const userQuery = useQuery({
    queryKey: ['user'],
    queryFn: async (): Promise<{ user: User }> => {
      const response = await api.get('/auth/me');
      return response.data;
    },
    enabled: !!authStore.token,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minuti
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout');
    },
    onSettled: () => {
      // Logout sempre, anche se la chiamata API fallisce
      authStore.logout();
      queryClient.clear(); // Pulisci tutte le cache
    },
  });

  // Computed properties
  const isAuthenticated = computed(() => !!authStore.token);
  const user = computed(() => authStore.user || userQuery.data?.user);
  const isLoading = computed(() =>
    loginMutation.isPending ||
    logoutMutation.isPending ||
    (!!authStore.token && userQuery.isLoading)
  );

  // Methods
  const login = (credentials: LoginCredentials) => {
    return loginMutation.mutateAsync(credentials);
  };

  const logout = () => {
    return logoutMutation.mutateAsync();
  };

  return {
    // State
    user,
    isAuthenticated,
    isLoading,

    // Actions
    login,
    logout,

    // Mutations state
    loginError: computed(() => loginMutation.error),
    loginLoading: computed(() => loginMutation.isPending),
    logoutLoading: computed(() => logoutMutation.isPending),

    // User query state
    userLoading: computed(() => userQuery.isLoading),
    userError: computed(() => userQuery.error),
  };
};