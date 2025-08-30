<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>Accedi a NetFriend</h1>
        <p>Bentornato! Inserisci le tue credenziali</p>
      </div>

      <!-- Messaggi di sistema -->
      <div v-if="systemMessage" class="alert" :class="systemMessageType">
        {{ systemMessage }}
      </div>

      <!-- Form di login -->
      <Form @submit="handleSubmit" v-slot="{ errors: formErrors }" class="login-form">
        <!-- Email Field -->
        <div class="form-group">
          <label for="email">Email</label>
          <Field
            id="email"
            name="email"
            type="email"
            :class="['form-control', { 'error': formErrors.email }]"
            placeholder="La tua email"
            :rules="validateEmail"
          />
          <ErrorMessage name="email" class="error-text" />
        </div>

        <!-- Password Field -->
        <div class="form-group">
          <label for="password">Password</label>
          <Field
            id="password"
            name="password"
            type="password"
            :class="['form-control', { 'error': formErrors.password }]"
            placeholder="La tua password"
            :rules="validatePassword"
          />
          <ErrorMessage name="password" class="error-text" />
        </div>

        <!-- Server Errors -->
        <div v-if="loginError" class="alert alert-error">
          {{ getErrorMessage(loginError) }}
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          :disabled="loginLoading"
          class="btn btn-primary btn-block"
        >
          <span v-if="loginLoading" class="spinner-sm"></span>
          {{ loginLoading ? 'Accesso in corso...' : 'Accedi' }}
        </button>
      </Form>

      <!-- Footer Links -->
      <div class="login-footer">
        <router-link to="/" class="back-link">
          ← Torna alla Homepage
        </router-link>
        <a href="#" class="forgot-link">Hai dimenticato la password?</a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { Form, Field, ErrorMessage } from 'vee-validate';
import { useRouter, useRoute } from 'vue-router';
import { useAuth } from '@/composables/useAuth';

// Router
const router = useRouter();
const route = useRoute();

// Auth composable
const { login, loginError, loginLoading } = useAuth();

// System messages based on query params
const systemMessage = computed(() => {
  const message = route.query.message as string;

  switch (message) {
    case 'session_expired':
      return 'La tua sessione è scaduta. Effettua nuovamente il login.';
    case 'auth_required':
      return 'Devi effettuare il login per accedere a questa pagina.';
    default:
      return null;
  }
});

const systemMessageType = computed(() => {
  const message = route.query.message as string;
  return message === 'session_expired' || message === 'auth_required'
    ? 'alert-warning'
    : 'alert-info';
});

// Validation rules
const validateEmail = (value: string) => {
  if (!value) return 'Email è obbligatoria';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'Formato email non valido';
  }
  return true;
};

const validatePassword = (value: string) => {
  if (!value) return 'Password è obbligatoria';
  if (value.length < 8) return 'Password deve essere di almeno 8 caratteri';
  return true;
};

// Form submission
const handleSubmit = async (values: { email: string; password: string }) => {
  try {
    await login(values);

    // Redirect dopo login success
    const redirect = route.query.redirect as string || '/dashboard';
    router.push(redirect);
  } catch (error) {
    console.error('Login failed:', error);
  }
};

// Error message formatter
const getErrorMessage = (error: any) => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  return 'Errore durante il login. Riprova più tardi.';
};

// Focus su email al mount
onMounted(() => {
  const emailInput = document.getElementById('email');
  if (emailInput) {
    emailInput.focus();
  }
});
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f4f4f4 0%, #e8e8e8 100%);
  padding: 2rem 1rem;
}

.login-card {
  background: white;
  padding: 3rem 2rem;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 64, 128, 0.15);
  width: 100%;
  max-width: 400px;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.login-header h1 {
  color: #004080;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.login-header p {
  color: #666;
  font-size: 1rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #333;
}

.form-control {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background-color: #fafafa;
}

.form-control:focus {
  outline: none;
  border-color: #004080;
  box-shadow: 0 0 0 3px rgba(0, 64, 128, 0.1);
  background-color: white;
}

.form-control.error {
  border-color: #dc3545;
}

.error-text {
  color: #dc3545;
  font-size: 0.875rem;
  margin-top: 0.25rem;
  display: block;
}

.btn {
  padding: 0.875rem 1rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
  text-align
  }