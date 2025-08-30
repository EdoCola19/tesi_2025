import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import LoginView from '@/views/LoginView.vue';
import { useAuth } from '@/composables/useAuth';
import { createRouter, createWebHistory } from 'vue-router';

// Mock useAuth composable
vi.mock('@/composables/useAuth');

const mockUseAuth = vi.mocked(useAuth);

// Create test router
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: { template: '<div>Home</div>' } },
    { path: '/login', component: LoginView },
    { path: '/dashboard', component: { template: '<div>Dashboard</div>' } },
  ],
});

describe('LoginView', () => {
  let mockLogin: ReturnType<typeof vi.fn>;
  let mockLogout: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockLogin = vi.fn();
    mockLogout = vi.fn();

    mockUseAuth.mockReturnValue({
      user: { value: null },
      isAuthenticated: { value: false },
      isLoading: { value: false },
      login: mockLogin,
      logout: mockLogout,
      loginError: { value: null },
      loginLoading: { value: false },
      logoutLoading: { value: false },
      userLoading: { value: false },
      userError: { value: null },
    } as any);
  });

  it('renders login form correctly', () => {
    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createTestingPinia({ createSpy: vi.fn }),
          router,
        ],
      },
    });

    expect(wrapper.find('h1').text()).toBe('Accedi a NetFriend');
    expect(wrapper.find('input[name="email"]').exists()).toBe(true);
    expect(wrapper.find('input[name="password"]').exists()).toBe(true);
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true);
  });

  it('shows validation errors for invalid input', async () => {
    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createTestingPinia({ createSpy: vi.fn }),
          router,
        ],
      },
    });

    // Submit form without filling fields
    await wrapper.find('form').trigger('submit');

    await wrapper.vm.$nextTick();

    // Should show validation errors
    expect(wrapper.text()).toContain('Email è obbligatoria');
    expect(wrapper.text()).toContain('Password è obbligatoria');
  });

  it('shows validation error for invalid email format', async () => {
    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createTestingPinia({ createSpy: vi.fn }),
          router,
        ],
      },
    });

    const emailInput = wrapper.find('input[name="email"]');
    await emailInput.setValue('invalid-email');
    await emailInput.trigger('blur');

    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Formato email non valido');
  });

  it('shows validation error for short password', async () => {
    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createTestingPinia({ createSpy: vi.fn }),
          router,
        ],
      },
    });

    const passwordInput = wrapper.find('input[name="password"]');
    await passwordInput.setValue('123');
    await passwordInput.trigger('blur');

    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Password deve essere di almeno 8 caratteri');
  });

  it('calls login function with correct credentials', async () => {
    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createTestingPinia({ createSpy: vi.fn }),
          router,
        ],
      },
    });

    const emailInput = wrapper.find('input[name="email"]');
    const passwordInput = wrapper.find('input[name="password"]');

    await emailInput.setValue('test@example.com');
    await passwordInput.setValue('password123');

    await wrapper.find('form').trigger('submit');

    expect(mockLogin).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
  });

  it('shows loading state during login', () => {
    mockUseAuth.mockReturnValue({
      user: { value: null },
      isAuthenticated: { value: false },
      isLoading: { value: false },
      login: mockLogin,
      logout: mockLogout,
      loginError: { value: null },
      loginLoading: { value: true }, // Loading state
      logoutLoading: { value: false },
      userLoading: { value: false },
      userError: { value: null },
    } as any);

    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createTestingPinia({ createSpy: vi.fn }),
          router,
        ],
      },
    });

    const submitButton = wrapper.find('button[type="submit"]');

    expect(submitButton.text()).toContain('Accesso in corso...');
    expect(submitButton.attributes('disabled')).toBeDefined();
    expect(wrapper.find('.spinner-sm').exists()).toBe(true);
  });

  it('shows server error message', () => {
    const errorMessage = 'Credenziali non valide';

    mockUseAuth.mockReturnValue({
      user: { value: null },
      isAuthenticated: { value: false },
      isLoading: { value: false },
      login: mockLogin,
      logout: mockLogout,
      loginError: {
        value: {
          response: {
            data: { message: errorMessage }
          }
        }
      },
      loginLoading: { value: false },
      logoutLoading: { value: false },
      userLoading: { value: false },
      userError: { value: null },
    } as any);

    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createTestingPinia({ createSpy: vi.fn }),
          router,
        ],
      },
    });

    expect(wrapper.find('.alert-error').text()).toContain(errorMessage);
  });

  it('shows system message from query params', async () => {
    await router.push('/login?message=session_expired');

    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createTestingPinia({ createSpy: vi.fn }),
          router,
        ],
      },
    });

    expect(wrapper.find('.alert-warning').text()).toContain('La tua sessione è scaduta');
  });
});