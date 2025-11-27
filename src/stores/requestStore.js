import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../lib/supabase'
import { apiClient } from '../lib/apiClient'
import toast from 'react-hot-toast'

export const useRequestStore = create(
  persist(
    (set, get) => ({
      // Current request state
      currentRequest: {
        id: null,
        name: '',
        method: 'GET',
        url: '',
        headers: [],
        params: [],
        body: {
          type: 'none', // none, json, form-data, x-www-form-urlencoded, raw, binary
          content: '',
          formData: [],
        },
        auth: {
          type: 'none', // none, bearer, basic, api-key
          token: '',
          username: '',
          password: '',
          key: '',
          value: '',
          addTo: 'header', // header, query
        },
        tests: '',
        preRequestScript: '',
      },
      
      // Response state
      currentResponse: null,
      isLoading: false,
      
      // History
      history: [],
      
      // Collections
      collections: [],
      activeCollection: null,
      
      // Environments
      environments: [],
      activeEnvironment: null,
      globalVariables: {},
      
      // Update current request
      updateRequest: (updates) => {
        set((state) => ({
          currentRequest: { ...state.currentRequest, ...updates }
        }))
      },
      
      // Add header
      addHeader: () => {
        set((state) => ({
          currentRequest: {
            ...state.currentRequest,
            headers: [...state.currentRequest.headers, { key: '', value: '', enabled: true }]
          }
        }))
      },
      
      // Update header
      updateHeader: (index, field, value) => {
        set((state) => ({
          currentRequest: {
            ...state.currentRequest,
            headers: state.currentRequest.headers.map((header, i) =>
              i === index ? { ...header, [field]: value } : header
            )
          }
        }))
      },
      
      // Remove header
      removeHeader: (index) => {
        set((state) => ({
          currentRequest: {
            ...state.currentRequest,
            headers: state.currentRequest.headers.filter((_, i) => i !== index)
          }
        }))
      },
      
      // Add param
      addParam: () => {
        set((state) => ({
          currentRequest: {
            ...state.currentRequest,
            params: [...state.currentRequest.params, { key: '', value: '', enabled: true }]
          }
        }))
      },
      
      // Update param
      updateParam: (index, field, value) => {
        set((state) => ({
          currentRequest: {
            ...state.currentRequest,
            params: state.currentRequest.params.map((param, i) =>
              i === index ? { ...param, [field]: value } : param
            )
          }
        }))
      },
      
      // Remove param
      removeParam: (index) => {
        set((state) => ({
          currentRequest: {
            ...state.currentRequest,
            params: state.currentRequest.params.filter((_, i) => i !== index)
          }
        }))
      },
      
      // Send request
      sendRequest: async () => {
        const { currentRequest, activeEnvironment, globalVariables } = get()
        
        set({ isLoading: true, currentResponse: null })
        
        try {
          // Process variables in URL, headers, params, body
          const processedRequest = await get().processVariables(currentRequest, activeEnvironment, globalVariables)
          
          // Build request config
          const config = {
            method: processedRequest.method,
            url: processedRequest.url,
            headers: {},
            params: {},
          }
          
          // Add headers
          processedRequest.headers
            .filter(h => h.enabled && h.key)
            .forEach(h => {
              config.headers[h.key] = h.value
            })
          
          // Add params
          processedRequest.params
            .filter(p => p.enabled && p.key)
            .forEach(p => {
              config.params[p.key] = p.value
            })
          
          // Add auth
          if (processedRequest.auth.type === 'bearer' && processedRequest.auth.token) {
            config.headers.Authorization = `Bearer ${processedRequest.auth.token}`
          } else if (processedRequest.auth.type === 'basic' && processedRequest.auth.username) {
            const credentials = btoa(`${processedRequest.auth.username}:${processedRequest.auth.password || ''}`)
            config.headers.Authorization = `Basic ${credentials}`
          } else if (processedRequest.auth.type === 'api-key' && processedRequest.auth.key) {
            if (processedRequest.auth.addTo === 'header') {
              config.headers[processedRequest.auth.key] = processedRequest.auth.value
            } else {
              config.params[processedRequest.auth.key] = processedRequest.auth.value
            }
          }
          
          // Add body
          if (['POST', 'PUT', 'PATCH'].includes(processedRequest.method)) {
            if (processedRequest.body.type === 'json' && processedRequest.body.content) {
              config.data = JSON.parse(processedRequest.body.content)
              config.headers['Content-Type'] = 'application/json'
            } else if (processedRequest.body.type === 'form-data') {
              const formData = new FormData()
              processedRequest.body.formData
                .filter(f => f.enabled && f.key)
                .forEach(f => {
                  if (f.type === 'file' && f.file) {
                    formData.append(f.key, f.file)
                  } else {
                    formData.append(f.key, f.value)
                  }
                })
              config.data = formData
            } else if (processedRequest.body.type === 'x-www-form-urlencoded') {
              const params = new URLSearchParams()
              processedRequest.body.formData
                .filter(f => f.enabled && f.key)
                .forEach(f => {
                  params.append(f.key, f.value)
                })
              config.data = params
              config.headers['Content-Type'] = 'application/x-www-form-urlencoded'
            } else if (processedRequest.body.type === 'raw' && processedRequest.body.content) {
              config.data = processedRequest.body.content
            }
          }
          
          // Send request through proxy
          const startTime = Date.now()
          const response = await apiClient.post('/proxy', config)
          const endTime = Date.now()
          
          const responseData = {
            status: response.data.status,
            statusText: response.data.statusText,
            headers: response.data.headers,
            data: response.data.data,
            time: endTime - startTime,
            size: JSON.stringify(response.data.data).length,
            timestamp: new Date().toISOString(),
          }
          
          set({ currentResponse: responseData, isLoading: false })
          
          // Save to history
          await get().saveToHistory(processedRequest, responseData)
          
          // Run tests if any
          if (processedRequest.tests) {
            await get().runTests(processedRequest.tests, responseData)
          }
          
        } catch (error) {
          const errorResponse = {
            status: error.response?.status || 0,
            statusText: error.response?.statusText || 'Network Error',
            headers: error.response?.headers || {},
            data: error.response?.data || { error: error.message },
            time: 0,
            size: 0,
            timestamp: new Date().toISOString(),
            error: true,
          }
          
          set({ currentResponse: errorResponse, isLoading: false })
          toast.error(`Request failed: ${error.message}`)
        }
      },
      
      // Process variables in request
      processVariables: async (request, environment, globalVars) => {
        const processString = (str) => {
          if (!str) return str
          
          // Replace environment variables
          if (environment) {
            Object.entries(environment.variables || {}).forEach(([key, value]) => {
              str = str.replace(new RegExp(`{{${key}}}`, 'g'), value)
            })
          }
          
          // Replace global variables
          Object.entries(globalVars || {}).forEach(([key, value]) => {
            str = str.replace(new RegExp(`{{${key}}}`, 'g'), value)
          })
          
          return str
        }
        
        return {
          ...request,
          url: processString(request.url),
          headers: request.headers.map(h => ({
            ...h,
            key: processString(h.key),
            value: processString(h.value),
          })),
          params: request.params.map(p => ({
            ...p,
            key: processString(p.key),
            value: processString(p.value),
          })),
          body: {
            ...request.body,
            content: processString(request.body.content),
          },
          auth: {
            ...request.auth,
            token: processString(request.auth.token),
            username: processString(request.auth.username),
            password: processString(request.auth.password),
            key: processString(request.auth.key),
            value: processString(request.auth.value),
          },
        }
      },
      
      // Save to history
      saveToHistory: async (request, response) => {
        try {
          const { data, error } = await supabase
            .from('request_history')
            .insert({
              name: request.name || `${request.method} ${request.url}`,
              method: request.method,
              url: request.url,
              headers: request.headers,
              params: request.params,
              body: request.body,
              auth: request.auth,
              response_status: response.status,
              response_time: response.time,
              response_size: response.size,
            })
            .select()
            .single()
          
          if (error) throw error
          
          // Add to local history
          set((state) => ({
            history: [{ ...data, response }, ...state.history.slice(0, 99)] // Keep last 100
          }))
          
        } catch (error) {
          console.error('Error saving to history:', error)
        }
      },
      
      // Load history
      loadHistory: async () => {
        try {
          const { data, error } = await supabase
            .from('request_history')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(100)
          
          if (error) throw error
          
          set({ history: data })
        } catch (error) {
          console.error('Error loading history:', error)
        }
      },
      
      // Run tests
      runTests: async (testScript, response) => {
        try {
          // Create test environment
          const testEnv = {
            pm: {
              test: (name, fn) => {
                try {
                  fn()
                  console.log(`✓ ${name}`)
                  toast.success(`Test passed: ${name}`)
                } catch (error) {
                  console.error(`✗ ${name}: ${error.message}`)
                  toast.error(`Test failed: ${name}`)
                }
              },
              expect: (actual) => ({
                to: {
                  equal: (expected) => {
                    if (actual !== expected) {
                      throw new Error(`Expected ${expected}, got ${actual}`)
                    }
                  },
                  be: {
                    ok: () => {
                      if (!actual) {
                        throw new Error(`Expected truthy value, got ${actual}`)
                      }
                    }
                  }
                }
              }),
              response: {
                status: response.status,
                headers: response.headers,
                json: () => response.data,
                text: () => JSON.stringify(response.data),
                time: response.time,
              }
            }
          }
          
          // Execute test script
          const testFunction = new Function('pm', testScript)
          testFunction(testEnv.pm)
          
        } catch (error) {
          console.error('Error running tests:', error)
          toast.error(`Test execution error: ${error.message}`)
        }
      },
      
      // Clear current request
      clearRequest: () => {
        set({
          currentRequest: {
            id: null,
            name: '',
            method: 'GET',
            url: '',
            headers: [],
            params: [],
            body: {
              type: 'none',
              content: '',
              formData: [],
            },
            auth: {
              type: 'none',
              token: '',
              username: '',
              password: '',
              key: '',
              value: '',
              addTo: 'header',
            },
            tests: '',
            preRequestScript: '',
          },
          currentResponse: null,
        })
      },
      
      // Load collections
      loadCollections: async () => {
        try {
          const { data, error } = await supabase
            .from('collections')
            .select(`
              *,
              collection_items (*)
            `)
            .order('created_at', { ascending: false })
          
          if (error) throw error
          
          set({ collections: data })
        } catch (error) {
          console.error('Error loading collections:', error)
        }
      },
      
      // Load environments
      loadEnvironments: async () => {
        try {
          const { data, error } = await supabase
            .from('environments')
            .select('*')
            .order('created_at', { ascending: false })
          
          if (error) throw error
          
          set({ environments: data })
        } catch (error) {
          console.error('Error loading environments:', error)
        }
      },
      
      // Set active environment
      setActiveEnvironment: (environment) => {
        set({ activeEnvironment: environment })
      },
    }),
    {
      name: 'edgeman-request',
      partialize: (state) => ({
        currentRequest: state.currentRequest,
        activeEnvironment: state.activeEnvironment,
        globalVariables: state.globalVariables,
      }),
    }
  )
)
