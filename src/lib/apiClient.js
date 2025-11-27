import axios from 'axios'
import { supabase } from './supabase'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    const { data: { session } } = await supabase.auth.getSession()
    
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    
    // Handle 401 errors (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        const { data, error: refreshError } = await supabase.auth.refreshSession()
        
        if (refreshError || !data.session) {
          // Redirect to login
          window.location.href = '/login'
          return Promise.reject(error)
        }
        
        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${data.session.access_token}`
        return apiClient(originalRequest)
      } catch (refreshError) {
        window.location.href = '/login'
        return Promise.reject(error)
      }
    }
    
    return Promise.reject(error)
  }
)

// API endpoints
export const api = {
  // Proxy endpoint for API requests
  proxy: (config) => apiClient.post('/proxy', config),
  
  // Health check
  health: () => apiClient.get('/health'),
  
  // User profile
  profile: {
    get: () => apiClient.get('/profile'),
    update: (data) => apiClient.put('/profile', data),
  },
  
  // Collections
  collections: {
    list: () => apiClient.get('/collections'),
    get: (id) => apiClient.get(`/collections/${id}`),
    create: (data) => apiClient.post('/collections', data),
    update: (id, data) => apiClient.put(`/collections/${id}`, data),
    delete: (id) => apiClient.delete(`/collections/${id}`),
    import: (data) => apiClient.post('/collections/import', data),
    export: (id) => apiClient.get(`/collections/${id}/export`),
  },
  
  // Environments
  environments: {
    list: () => apiClient.get('/environments'),
    create: (data) => apiClient.post('/environments', data),
    update: (id, data) => apiClient.put(`/environments/${id}`, data),
    delete: (id) => apiClient.delete(`/environments/${id}`),
  },
  
  // History
  history: {
    list: (params) => apiClient.get('/history', { params }),
    delete: (id) => apiClient.delete(`/history/${id}`),
    clear: () => apiClient.delete('/history'),
  },
  
  // Monitoring
  monitoring: {
    list: () => apiClient.get('/monitors'),
    create: (data) => apiClient.post('/monitors', data),
    update: (id, data) => apiClient.put(`/monitors/${id}`, data),
    delete: (id) => apiClient.delete(`/monitors/${id}`),
    logs: (id, params) => apiClient.get(`/monitors/${id}/logs`, { params }),
    stats: (id, params) => apiClient.get(`/monitors/${id}/stats`, { params }),
  },
  
  // Teams
  teams: {
    list: () => apiClient.get('/teams'),
    create: (data) => apiClient.post('/teams', data),
    update: (id, data) => apiClient.put(`/teams/${id}`, data),
    delete: (id) => apiClient.delete(`/teams/${id}`),
    members: {
      list: (teamId) => apiClient.get(`/teams/${teamId}/members`),
      add: (teamId, data) => apiClient.post(`/teams/${teamId}/members`, data),
      update: (teamId, userId, data) => apiClient.put(`/teams/${teamId}/members/${userId}`, data),
      remove: (teamId, userId) => apiClient.delete(`/teams/${teamId}/members/${userId}`),
    },
  },
  
  // Admin
  admin: {
    stats: () => apiClient.get('/admin/stats'),
    users: {
      list: (params) => apiClient.get('/admin/users', { params }),
      get: (id) => apiClient.get(`/admin/users/${id}`),
      update: (id, data) => apiClient.put(`/admin/users/${id}`, data),
      delete: (id) => apiClient.delete(`/admin/users/${id}`),
    },
    system: {
      health: () => apiClient.get('/admin/system/health'),
      logs: (params) => apiClient.get('/admin/system/logs', { params }),
    },
  },
  
  // Code generation
  codegen: {
    generate: (request, language) => 
      apiClient.post('/codegen', { request, language }),
  },
  
  // Schema validation
  schema: {
    validate: (schema, data) => 
      apiClient.post('/schema/validate', { schema, data }),
    generate: (data) => 
      apiClient.post('/schema/generate', { data }),
  },
  
  // WebSocket testing
  websocket: {
    connect: (url, protocols) => 
      apiClient.post('/websocket/connect', { url, protocols }),
    send: (connectionId, message) => 
      apiClient.post(`/websocket/${connectionId}/send`, { message }),
    disconnect: (connectionId) => 
      apiClient.delete(`/websocket/${connectionId}`),
  },
  
  // GraphQL
  graphql: {
    introspect: (endpoint, headers) => 
      apiClient.post('/graphql/introspect', { endpoint, headers }),
    query: (endpoint, query, variables, headers) => 
      apiClient.post('/graphql/query', { endpoint, query, variables, headers }),
  },
  
  // Mock server
  mock: {
    create: (data) => apiClient.post('/mock', data),
    update: (id, data) => apiClient.put(`/mock/${id}`, data),
    delete: (id) => apiClient.delete(`/mock/${id}`),
    logs: (id, params) => apiClient.get(`/mock/${id}/logs`, { params }),
  },
}
