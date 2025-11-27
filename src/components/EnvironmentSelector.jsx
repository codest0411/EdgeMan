import { useState, useEffect } from 'react'
import { Globe, ChevronDown } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'

const EnvironmentSelector = ({ onEnvironmentChange }) => {
  const { user } = useAuthStore()
  const [environments, setEnvironments] = useState([])
  const [selectedEnv, setSelectedEnv] = useState(null)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (user?.id) {
      loadEnvironments()
    }
  }, [user])

  const loadEnvironments = async () => {
    if (!user?.id) return
    
    try {
      // Load from Supabase if available
      if (supabase) {
        const { data, error } = await supabase
          .from('environments')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
        
        if (error) throw error
        
        setEnvironments(data || [])
        
        // Load active environment
        const activeEnvId = localStorage.getItem('edgeman_active_environment')
        if (activeEnvId && data) {
          const active = data.find(env => env.id === activeEnvId)
          if (active) {
            setSelectedEnv(active)
            if (onEnvironmentChange) onEnvironmentChange(active)
          }
        }
      } else {
        // Fallback to localStorage
        const savedEnvironments = localStorage.getItem('edgeman_environments')
        const activeEnv = localStorage.getItem('edgeman_active_environment')
        
        if (savedEnvironments) {
          const envs = JSON.parse(savedEnvironments)
          setEnvironments(envs)
          
          if (activeEnv) {
            const active = envs.find(env => env.id === activeEnv)
            if (active) {
              setSelectedEnv(active)
              if (onEnvironmentChange) onEnvironmentChange(active)
            }
          }
        }
      }
    } catch (error) {
      console.error('Error loading environments:', error)
    }
  }

  const handleEnvironmentSelect = (env) => {
    setSelectedEnv(env)
    localStorage.setItem('edgeman_active_environment', env.id)
    if (onEnvironmentChange) onEnvironmentChange(env)
    setIsOpen(false)
  }

  const clearEnvironment = () => {
    setSelectedEnv(null)
    localStorage.removeItem('edgeman_active_environment')
    if (onEnvironmentChange) onEnvironmentChange(null)
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors duration-200"
      >
        <div className="flex items-center space-x-2">
          <Globe className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          <span className="text-sm">
            {selectedEnv ? selectedEnv.name : 'No Environment'}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
          <div className="p-2">
            <button
              onClick={clearEnvironment}
              className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors duration-200"
            >
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                <span>No Environment</span>
              </div>
            </button>
            
            {environments.length > 0 && (
              <div className="border-t border-gray-200 dark:border-gray-600 mt-2 pt-2">
                {environments.map((env) => (
                  <button
                    key={env.id}
                    onClick={() => handleEnvironmentSelect(env)}
                    className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors duration-200 ${
                      selectedEnv?.id === env.id
                        ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${
                        selectedEnv?.id === env.id ? 'bg-primary-500' : 'bg-blue-500'
                      }`}></div>
                      <div>
                        <div className="font-medium">{env.name}</div>
                        {env.description && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {env.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            
            {environments.length === 0 && (
              <div className="px-3 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                No environments found. Create one in the Environments page.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default EnvironmentSelector
