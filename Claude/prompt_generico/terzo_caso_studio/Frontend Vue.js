// === package.json (Frontend) ===
{
  "name": "connecthub-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "serve": "vue-cli-service serve",
    "build": "vue-cli-service build",
    "lint": "vue-cli-service lint"
  },
  "dependencies": {
    "vue": "^3.3.4",
    "vue-router": "^4.2.4",
    "vuex": "^4.1.0",
    "axios": "^1.5.0",
    "@vue/composition-api": "^1.7.2"
  },
  "devDependencies": {
    "@vue/cli-service": "^5.0.8",
    "@vue/cli-plugin-router": "^5.0.8",
    "@vue/cli-plugin-vuex": "^5.0.8"
  }
}

// === src/main.js ===
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import './assets/css/global.css'

const app = createApp(App)

app.use(store)
app.use(router)
app.mount('#app')

// === src/App.vue ===
<template>
  <div id="app">
    <Navbar />
    <main class="main-content">
      <router-view />
    </main>
    <Footer />
  </div>
</template>

<script>
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'

export default {
  name: 'App',
  components: {
    Navbar,
    Footer
  },
  created() {
    // Check if user is logged in on app start
    const token = localStorage.getItem('token')
    if (token) {
      this.$store.dispatch('auth/validateToken')
    }
  }
}
</script>

// === src/router/index.js ===
import { createRouter, createWebHistory } from 'vue-router'
import store from '../store'

import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import Dashboard from '../views/Dashboard.vue'
import Contact from '../views/Contact.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    beforeEnter: (to, from, next) => {
      if (store.getters['auth/isAuthenticated']) {
        next('/dashboard')
      } else {
        next()
      }
    }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/contact',
    name: 'Contact',
    component: Contact
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    if (to.hash) {
      return { el: to.hash }
    }
    return { top: 0 }
  }
})

// Navigation guard
router.beforeEach((to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const isAuthenticated = store.getters['auth/isAuthenticated']

  if (requiresAuth && !isAuthenticated) {
    next('/login')
  } else {
    next()
  }
})

export default router

// === src/store/index.js ===
import { createStore } from 'vuex'
import auth from './modules/auth'
import user from './modules/user'

export default createStore({
  modules: {
    auth,
    user
  }
})

// === src/store/modules/auth.js ===
import api from '../../services/api'

const state = {
  token: localStorage.getItem('token') || null,
  user: null,
  loading: false,
  error: null
}

const mutations = {
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  SET_ERROR(state, error) {
    state.error = error
  },
  SET_TOKEN(state, token) {
    state.token = token
    if (token) {
      localStorage.setItem('token', token)
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    } else {
      localStorage.removeItem('token')
      delete api.defaults.headers.common['Authorization']
    }
  },
  SET_USER(state, user) {
    state.user = user
  },
  CLEAR_AUTH(state) {
    state.token = null
    state.user = null
    state.error = null
    localStorage.removeItem('token')
    delete api.defaults.headers.common['Authorization']
  }
}

const actions = {
  async login({ commit }, credentials) {
    try {
      commit('SET_LOADING', true)
      commit('SET_ERROR', null)

      const response = await api.post('/auth/login', credentials)
      const { token, user } = response.data

      commit('SET_TOKEN', token)
      commit('SET_USER', user)

      return { success: true, user }
    } catch (error) {
      const message = error.response?.data?.message || 'Errore durante il login'
      commit('SET_ERROR', message)
      return { success: false, error: message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async register({ commit }, userData) {
    try {
      commit('SET_LOADING', true)
      commit('SET_ERROR', null)

      const response = await api.post('/auth/register', userData)
      const { token, user } = response.data

      commit('SET_TOKEN', token)
      commit('SET_USER', user)

      return { success: true, user }
    } catch (error) {
      const message = error.response?.data?.message || 'Errore durante la registrazione'
      commit('SET_ERROR', message)
      return { success: false, error: message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async validateToken({ commit }) {
    try {
      const response = await api.get('/auth/me')
      commit('SET_USER', response.data.user)
      return true
    } catch (error) {
      commit('CLEAR_AUTH')
      return false
    }
  },

  logout({ commit }) {
    commit('CLEAR_AUTH')
    // Optional: call logout endpoint
    api.post('/auth/logout').catch(() => {})
  }
}

const getters = {
  isAuthenticated: state => !!state.token,
  currentUser: state => state.user,
  loading: state => state.loading,
  error: state => state.error
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}

// === src/services/api.js ===
import axios from 'axios'
import store from '../store'
import router from '../router'

const API_BASE_URL = process.env.VUE_APP_API_URL || 'http://localhost:3000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      store.dispatch('auth/logout')
      router.push('/login')
    }
    return Promise.reject(error)
  }
)

export default api

// === src/components/Navbar.vue ===
<template>
  <nav class="navbar">
    <div class="nav-container">
      <router-link to="/" class="logo">ConnectHub</router-link>

      <ul class="nav-links">
        <li><router-link to="/#chi-siamo">Chi Siamo</router-link></li>
        <li><router-link to="/contact">Contatti</router-link></li>

        <li v-if="!isAuthenticated">
          <router-link to="/login" class="user-menu">Login</router-link>
        </li>

        <li v-else class="user-dropdown">
          <div class="user-info">
            <span>👋 Ciao, {{ currentUser?.name }}!</span>
            <div class="dropdown-content">
              <router-link to="/dashboard">Dashboard</router-link>
              <a href="#" @click.prevent="handleLogout">Logout</a>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </nav>
</template>

<script>
import { computed } from 'vue'
import { useStore, useRouter } from 'vuex'

export default {
  name: 'Navbar',
  setup() {
    const store = useStore()
    const router = useRouter()

    const isAuthenticated = computed(() => store.getters['auth/isAuthenticated'])
    const currentUser = computed(() => store.getters['auth/currentUser'])

    const handleLogout = async () => {
      await store.dispatch('auth/logout')
      router.push('/')
    }

    return {
      isAuthenticated,
      currentUser,
      handleLogout
    }
  }
}
</script>

// === src/views/Home.vue ===
<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="hero">
      <div class="container">
        <h1>Benvenuto su ConnectHub</h1>
        <p class="subtitle">Il social network che connette persone, idee e opportunità</p>

        <router-link
          :to="isAuthenticated ? '/dashboard' : '/login'"
          class="cta-button"
        >
          {{ isAuthenticated ? 'Vai alla Dashboard' : 'Inizia Subito' }}
        </router-link>

        <div class="features">
          <div class="feature-card">
            <span class="feature-icon">👥</span>
            <h3>Connessioni Autentiche</h3>
            <p>Trova e connettiti con persone che condividono i tuoi interessi</p>
          </div>
          <div class="feature-card">
            <span class="feature-icon">💬</span>
            <h3>Messaggi Sicuri</h3>
            <p>Comunicazioni private e protette con crittografia end-to-end</p>
          </div>
          <div class="feature-card">
            <span class="feature-icon">🌟</span>
            <h3>Contenuti Unici</h3>
            <p>Condividi i tuoi momenti speciali con una community globale</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Chi Siamo Section -->
    <section id="chi-siamo" class="section">
      <div class="container">
        <h2>Chi Siamo</h2>
        <p>ConnectHub nasce dalla visione di creare un social network che metta al centro le persone e le loro relazioni autentiche. La nostra piattaforma è progettata per favorire connessioni significative, rispettando la privacy e promuovendo un ambiente digitale sano e positivo.</p>

        <p>Fondata nel 2024, la nostra mission è quella di ridefinire il modo in cui le persone si connettono online, privilegiando la qualità delle interazioni rispetto alla quantità.</p>
      </div>
    </section>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useStore } from 'vuex'

export default {
  name: 'Home',
  setup() {
    const store = useStore()
    const isAuthenticated = computed(() => store.getters['auth/isAuthenticated'])

    return {
      isAuthenticated
    }
  }
}
</script>

// === src/views/Login.vue ===
<template>
  <div class="login-page">
    <div class="login-container">
      <div class="logo">
        <h1>ConnectHub</h1>
        <p>Accedi alla tua community</p>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="alert error">
        {{ error }}
      </div>

      <!-- Success Message -->
      <div v-if="successMessage" class="alert success">
        {{ successMessage }}
      </div>

      <!-- Tabs -->
      <div class="auth-tabs">
        <button
          :class="{ active: activeTab === 'login' }"
          @click="activeTab = 'login'"
          class="tab-btn"
        >
          Login
        </button>
        <button
          :class="{ active: activeTab === 'register' }"
          @click="activeTab = 'register'"
          class="tab-btn"
        >
          Registrati
        </button>
      </div>

      <!-- Login Form -->
      <form v-if="activeTab === 'login'" @submit.prevent="handleLogin" class="auth-form">
        <div class="form-group">
          <label for="reg_email">Email</label>
          <input
            type="email"
            id="reg_email"
            v-model="registerForm.email"
            required
            :disabled="loading"
          >
        </div>

        <div class="form-group">
          <label for="reg_password">Password</label>
          <input
            type="password"
            id="reg_password"
            v-model="registerForm.password"
            required
            minlength="6"
            :disabled="loading"
          >
        </div>

        <div class="form-group">
          <label for="confirm_password">Conferma Password</label>
          <input
            type="password"
            id="confirm_password"
            v-model="registerForm.confirmPassword"
            required
            minlength="6"
            :disabled="loading"
          >
        </div>

        <button type="submit" class="submit-btn" :disabled="loading">
          {{ loading ? 'Registrazione...' : 'Registrati' }}
        </button>
      </form>

      <div class="demo-info">
        <h4>Account Demo per Testing:</h4>
        <p><strong>Email:</strong> mario@email.com<br>
        <strong>Password:</strong> password</p>
      </div>

      <div class="back-link">
        <router-link to="/">← Torna alla homepage</router-link>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useStore, useRouter } from 'vuex'

export default {
  name: 'Login',
  setup() {
    const store = useStore()
    const router = useRouter()

    const activeTab = ref('login')
    const successMessage = ref('')

    const loginForm = ref({
      email: '',
      password: ''
    })

    const registerForm = ref({
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    })

    const loading = computed(() => store.getters['auth/loading'])
    const error = computed(() => store.getters['auth/error'])

    const handleLogin = async () => {
      const result = await store.dispatch('auth/login', loginForm.value)

      if (result.success) {
        router.push('/dashboard')
      }
    }

    const handleRegister = async () => {
      if (registerForm.value.password !== registerForm.value.confirmPassword) {
        // Handle password mismatch
        return
      }

      const result = await store.dispatch('auth/register', {
        name: registerForm.value.name,
        email: registerForm.value.email,
        password: registerForm.value.password
      })

      if (result.success) {
        router.push('/dashboard')
      }
    }

    return {
      activeTab,
      loginForm,
      registerForm,
      loading,
      error,
      successMessage,
      handleLogin,
      handleRegister
    }
  }
}
</script>

// === src/views/Dashboard.vue ===
<template>
  <div class="dashboard">
    <div class="container">
      <!-- Welcome Section -->
      <div class="welcome-section">
        <h1>Benvenuto nella tua Dashboard!</h1>
        <p>Gestisci il tuo profilo e resta connesso con la community</p>

        <!-- Stats Grid -->
        <div class="stats-grid" v-if="stats">
          <div class="stat-card">
            <span class="stat-icon">👥</span>
            <div class="stat-number">{{ stats.friends }}</div>
            <div class="stat-label">Amici</div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">💬</span>
            <div class="stat-number">{{ stats.messages }}</div>
            <div class="stat-label">Messaggi</div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">📸</span>
            <div class="stat-number">{{ stats.posts }}</div>
            <div class="stat-label">Post</div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">❤️</span>
            <div class="stat-number">{{ formatNumber(stats.likes) }}</div>
            <div class="stat-label">Mi piace</div>
          </div>
        </div>
      </div>

      <!-- Profile Section -->
      <div class="dashboard-section">
        <h2>Il Tuo Profilo</h2>
        <div class="user-profile" v-if="currentUser">
          <div class="profile-avatar">
            <div class="avatar">
              {{ getInitials(currentUser.name) }}
            </div>
            <h3>{{ currentUser.name }}</h3>
          </div>
          <div class="profile-details">
            <div class="detail-row">
              <span class="detail-label">Email:</span>
              <span class="detail-value">{{ currentUser.email }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Membro dal:</span>
              <span class="detail-value">{{ formatDate(currentUser.created_at) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Ultimo accesso:</span>
              <span class="detail-value">{{ formatDate(currentUser.lastLogin) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Status:</span>
              <span class="detail-value online">🟢 Online</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="dashboard-section">
        <h2>Azioni Rapide</h2>
        <div class="quick-actions">
          <button class="action-btn" @click="showNotImplemented">
            ✏️ Modifica Profilo
          </button>
          <button class="action-btn" @click="showNotImplemented">
            👥 Trova Amici
          </button>
          <button class="action-btn" @click="showNotImplemented">
            📝 Nuovo Post
          </button>
          <button class="action-btn" @click="showNotImplemented">
            💬 Messaggi
          </button>
          <button class="action-btn" @click="showNotImplemented">
            🔔 Notifiche
          </button>
          <button class="action-btn" @click="showNotImplemented">
            ⚙️ Impostazioni
          </button>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="dashboard-section">
        <h2>Attività Recente</h2>
        <ul class="recent-activity">
          <li class="activity-item">
            <strong>Benvenuto su ConnectHub!</strong><br>
            Il tuo account è stato creato con successo.<br>
            <span class="activity-time">{{ formatDate(currentUser?.created_at) }}</span>
          </li>
          <li class="activity-item">
            <strong>Primo accesso completato</strong><br>
            Hai effettuato l'accesso alla dashboard per la prima volta.<br>
            <span class="activity-time">Proprio ora</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import api from '../services/api'

export default {
  name: 'Dashboard',
  setup() {
    const store = useStore()
    const stats = ref(null)

    const currentUser = computed(() => store.getters['auth/currentUser'])

    const loadStats = async () => {
      try {
        const response = await api.get('/users/stats')
        stats.value = response.data.stats
      } catch (error) {
        console.error('Error loading stats:', error)
      }
    }

    const getInitials = (name) => {
      return name ? name.substr(0, 2).toUpperCase() : '??'
    }

    const formatDate = (dateString) => {
      if (!dateString) return 'Non disponibile'
      return new Date(dateString).toLocaleDateString('it-IT', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }

    const formatNumber = (num) => {
      if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k'
      }
      return num.toString()
    }

    const showNotImplemented = () => {
      alert('Funzionalità in sviluppo!')
    }

    onMounted(() => {
      loadStats()
    })

    return {
      currentUser,
      stats,
      getInitials,
      formatDate,
      formatNumber,
      showNotImplemented
    }
  }
}
</script>

// === src/views/Contact.vue ===
<template>
  <div class="contact-page">
    <div class="container">
      <div class="section">
        <h2>Contatti</h2>
        <p>Siamo sempre felici di sentire dalla nostra community! Se hai domande, suggerimenti o hai bisogno di supporto, non esitare a contattarci.</p>

        <div class="contact-info">
          <div class="contact-card">
            <h3>📧 Email</h3>
            <p><strong>info@connecthub.com</strong></p>
            <p>Supporto generale</p>
          </div>
          <div class="contact-card">
            <h3>🎧 Supporto</h3>
            <p><strong>support@connecthub.com</strong></p>
            <p>Assistenza tecnica 24/7</p>
          </div>
        </div>

        <!-- Success Message -->
        <div v-if="successMessage" class="alert success">
          {{ successMessage }}
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="alert error">
          {{ errorMessage }}
        </div>

        <form @submit.prevent="handleSubmit" class="contact-form">
          <div class="form-group">
            <label for="nome">Nome</label>
            <input
              type="text"
              id="nome"
              v-model="form.nome"
              required
              :disabled="loading"
            >
          </div>
          <div class="form-group">
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              v-model="form.email"
              required
              :disabled="loading"
            >
          </div>
          <div class="form-group full-width">
            <label for="messaggio">Messaggio</label>
            <textarea
              id="messaggio"
              v-model="form.messaggio"
              placeholder="Scrivi qui il tuo messaggio..."
              required
              :disabled="loading"
            ></textarea>
          </div>
          <div class="form-group full-width">
            <button type="submit" class="submit-btn" :disabled="loading">
              {{ loading ? 'Invio in corso...' : 'Invia Messaggio' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'Contact',
  setup() {
    const form = ref({
      nome: '',
      email: '',
      messaggio: ''
    })

    const loading = ref(false)
    const successMessage = ref('')
    const errorMessage = ref('')

    const handleSubmit = async () => {
      loading.value = true
      errorMessage.value = ''

      try {
        // Simulate form submission
        await new Promise(resolve => setTimeout(resolve, 1000))

        successMessage.value = 'Grazie per il tuo messaggio! Ti risponderemo presto.'

        // Reset form
        form.value = {
          nome: '',
          email: '',
          messaggio: ''
        }

        setTimeout(() => {
          successMessage.value = ''
        }, 5000)

      } catch (error) {
        errorMessage.value = 'Errore durante l\'invio del messaggio. Riprova più tardi.'
      } finally {
        loading.value = false
      }
    }

    return {
      form,
      loading,
      successMessage,
      errorMessage,
      handleSubmit
    }
  }
}
</script>

// === src/components/Footer.vue ===
<template>
  <footer class="footer">
    <div class="footer-content">
      <div class="footer-links">
        <a href="#privacy">Privacy Policy</a>
        <a href="#terms">Termini di Servizio</a>
        <a href="/contact">Supporto</a>
        <a href="#blog">Blog</a>
        <a href="#careers">Lavora con noi</a>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2025 ConnectHub. Tutti i diritti riservati.</p>
        <p>Connettere il mondo, una persona alla volta.</p>
      </div>
    </div>
  </footer>
</template>

<script>
export default {
  name: 'Footer'
}
</script>

// === src/assets/css/global.css ===
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  line-height: 1.6;
  color: #333;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* Navbar */
.navbar {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 1rem 0;
  position: fixed;
  width: 100%;
  top: 0;
  z-index: 1000;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 2rem;
}

.logo {
  font-size: 1.8rem;
  font-weight: bold;
  color: #667eea;
  text-decoration: none;
  transition: transform 0.3s ease;
}

.logo:hover {
  transform: scale(1.05);
}

.nav-links {
  display: flex;
  list-style: none;
  gap: 2rem;
  align-items: center;
}

.nav-links a {
  text-decoration: none;
  color: #333;
  font-weight: 500;
  transition: all 0.3s ease;
  position: relative;
}

.nav-links a::after {
  content: '';
  position: absolute;
  width: 0;
  height: 2px;
  bottom: -5px;
  left: 50%;
  background: #667eea;
  transition: all 0.3s ease;
}

.nav-links a:hover::after {
  width: 100%;
  left: 0;
}

.nav-links a:hover {
  color: #667eea;
}

.user-menu {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.user-menu:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
}

.user-dropdown {
  position: relative;
}

.user-info {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  cursor: pointer;
  position: relative;
}

.dropdown-content {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  min-width: 160px;
  box-shadow: 0 8px 16px rgba(0,0,0,0.2);
  border-radius: 8px;
  z-index: 1;
  display: none;
  margin-top: 0.5rem;
}

.user-dropdown:hover .dropdown-content {
  display: block;
}

.dropdown-content a {
  color: #333;
  padding: 12px 16px;
  text-decoration: none;
  display: block;
  transition: background 0.3s;
}

.dropdown-content a:hover {
  background-color: #f1f1f1;
}

/* Main Content */
.main-content {
  margin-top: 80px;
  min-height: calc(100vh - 80px);
}

/* Common Sections */
.section {
  background: rgba(255, 255, 255, 0.9);
  margin: 2rem 0;
  padding: 3rem;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.section h2 {
  color: #667eea;
  margin-bottom: 1.5rem;
  font-size: 2.2rem;
  position: relative;
  display: inline-block;
}

.section h2::after {
  content: '';
  position: absolute;
  width: 50px;
  height: 3px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  bottom: -10px;
  left: 0;
  border-radius: 2px;
}

/* Hero Section */
.hero {
  text-align: center;
  padding: 4rem 3rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  position: relative;
  overflow: hidden;
  margin: 0;
  border-radius: 0;
}

.hero h1 {
  font-size: 3.5rem;
  margin-bottom: 1rem;
  position: relative;
  z-index: 1;
}

.hero .subtitle {
  font-size: 1.3rem;
  margin-bottom: 2rem;
  opacity: 0.9;
  position: relative;
  z-index: 1;
}

.cta-button {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  padding: 1rem 2rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50px;
  text-decoration: none;
  font-weight: bold;
  transition: all 0.3s ease;
  display: inline-block;
  position: relative;
  z-index: 1;
  backdrop-filter: blur(10px);
}

.cta-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

/* Features Grid */
.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin: 2rem 0;
}

.feature-card {
  background: rgba(255, 255, 255, 0.1);
  padding: 2rem;
  border-radius: 15px;
  text-align: center;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  display: block;
}

/* Forms */
.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 1.5rem;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #555;
}

.form-group input,
.form-group textarea {
  padding: 1rem;
  border: 2px solid #e1e5e9;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: #f8f9fa;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group textarea {
  resize: vertical;
  min-height: 120px;
}

.submit-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Alerts */
.alert {
  padding: 1rem;
  border-radius: 10px;
  margin-bottom: 1.5rem;
  font-weight: 500;
}

.alert.error {
  background: #fee;
  color: #c33;
  border: 2px solid #fcc;
}

.alert.success {
  background: #efe;
  color: #363;
  border: 2px solid #cfc;
}

/* Login Page */
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.login-container {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 3rem;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 450px;
  position: relative;
  overflow: hidden;
}

.login-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2);
}

.logo {
  text-align: center;
  margin-bottom: 2rem;
}

.logo h1 {
  color: #667eea;
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.logo p {
  color: #666;
  font-size: 1.1rem;
}

.auth-tabs {
  display: flex;
  margin-bottom: 2rem;
  background: #f8f9fa;
  border-radius: 10px;
  padding: 0.5rem;
}

.tab-btn {
  flex: 1;
  padding: 1rem;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
}

.tab-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.demo-info {
  background: rgba(102, 126, 234, 0.1);
  padding: 1rem;
  border-radius: 10px;
  margin-top: 2rem;
  font-size: 0.9rem;
  color: #555;
}

.demo-info h4 {
  color: #667eea;
  margin-bottom: 0.5rem;
}

.back-link {
  text-align: center;
  margin-top: 2rem;
}

.back-link a {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
}

.back-link a:hover {
  text-decoration: underline;
}

/* Dashboard */
.dashboard {
  padding: 2rem 0;
}

.welcome-section {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 3rem;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
  text-align: center;
}

.welcome-section h1 {
  color: #667eea;
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.welcome-section p {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin: 2rem 0;
}

.stat-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 2rem;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  text-align: center;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  display: block;
}

.stat-number {
  font-size: 2rem;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 0.5rem;
}

.stat-label {
  color: #666;
  font-weight: 500;
}

.dashboard-section {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 2.5rem;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  margin: 2rem 0;
}

.user-profile {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 2rem;
  align-items: start;
}

.profile-avatar {
  text-align: center;
}

.avatar {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 4rem;
  color: white;
  margin: 0 auto 1rem;
}

.profile-details {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 15px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid #e1e5e9;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  font-weight: 600;
  color: #555;
}

.detail-value {
  color: #333;
}

.detail-value.online {
  color: #28a745;
  font-weight: 600;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 2rem;
}

.action-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 1.5rem;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  text-align: center;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
}

.recent-activity {
  list-style: none;
}

.activity-item {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 10px;
  margin-bottom: 1rem;
  border-left: 4px solid #667eea;
}

.activity-time {
  color: #666;
  font-size: 0.9rem;
}

/* Contact Page */
.contact-page {
  padding: 2rem 0;
}

.contact-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin: 2rem 0;
}

.contact-card {
  text-align: center;
  padding: 1.5rem;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 15px;
}

.contact-card h3 {
  color: #667eea;
  margin-bottom: 1rem;
}

.contact-form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-top: 2rem;
}

/* Footer */
.footer {
  background: rgba(0, 0, 0, 0.8);
  color: white;
  text-align: center;
  padding: 3rem 0 2rem;
  margin-top: 4rem;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.footer-links {
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.footer-links a {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer-links a:hover {
  color: #667eea;
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 2rem;
  margin-top: 2rem;
  opacity: 0.6;
}

/* Responsive Design */
@media (max-width: 768px) {
  .nav-container {
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
  }

  .nav-links {
    gap: 1rem;
  }

  .hero h1 {
    font-size: 2.5rem;
  }

  .hero .subtitle {
    font-size: 1.1rem;
  }

  .contact-form {
    grid-template-columns: 1fr;
  }

  .section {
    padding: 2rem;
    margin: 1rem 0;
  }

  .features {
    grid-template-columns: 1fr;
  }

  .footer-links {
    gap: 1rem;
  }

  .login-container {
    padding: 2rem;
    margin: 1rem;
  }

  .logo h1 {
    font-size: 2rem;
  }

  .welcome-section {
    padding: 2rem;
  }

  .welcome-section h1 {
    font-size: 2rem;
  }

  .user-profile {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .quick-actions {
    grid-template-columns: 1fr;
  }
}

/* Smooth scrolling */
html {
  scroll-behavior: smooth;
}

/* Vue transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from {
  transform: translateX(-100%);
}

.slide-leave-to {
  transform: translateX(100%);
}

// === .env.example (Frontend) ===
VUE_APP_API_URL=http://localhost:3000/api
VUE_APP_APP_NAME=ConnectHub">
          <label for="email">Email</label>
          <input
            type="email"
            id="email"
            v-model="loginForm.email"
            required
            :disabled="loading"
          >
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input
            type="password"
            id="password"
            v-model="loginForm.password"
            required
            :disabled="loading"
          >
        </div>

        <button type="submit" class="submit-btn" :disabled="loading">
          {{ loading ? 'Accesso in corso...' : 'Accedi' }}
        </button>
      </form>

      <!-- Register Form -->
      <form v-else @submit.prevent="handleRegister" class="auth-form">
        <div class="form-group">
          <label for="name">Nome Completo</label>
          <input
            type="text"
            id="name"
            v-model="registerForm.name"
            required
            :disabled="loading"
          >
        </div>

        <div class="form-group