import { useState, useEffect } from 'react'
import { Plus, Globe, Edit, Trash2, Copy, Download, Upload, CheckCircle, X, Save } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { useAuthStore } from '../../stores/authStore'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

const EnvironmentsPage = () => {
  const { user } = useAuthStore()
  const [environments, setEnvironments] = useState([])
  const [activeEnv, setActiveEnv] = useState(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingEnvironment, setEditingEnvironment] = useState(null)
  const [newEnvironment, setNewEnvironment] = useState({ name: '', description: '', variables: [] })
  const [newVariable, setNewVariable] = useState({ key: '', value: '' })

  // Load environments from API
  useEffect(() => {
    if (user?.id) {
      fetchEnvironments()
    }
    const savedActiveEnv = localStorage.getItem('edgeman_active_environment')
    if (savedActiveEnv) {
      setActiveEnv(savedActiveEnv)
    }
  }, [user])

  const fetchEnvironments = async () => {
    try {
      // Try Supabase first, fallback to localStorage
      if (user?.id && supabase) {
        try {
          const { data, error } = await supabase
            .from('environments')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
          
          if (!error && data) {
            setEnvironments(data)
            console.log('✅ Environments loaded from Supabase:', data.length)
            return
          }
        } catch (err) {
          console.log('Supabase not available, using localStorage')
        }
      }
      
      // Fallback to localStorage
      const stored = localStorage.getItem('edgeman_environments')
      let environments = stored ? JSON.parse(stored) : []
      
      // Create default environment if none exist
      if (environments.length === 0) {
        const defaultEnv = {
          id: Date.now().toString(),
          user_id: user?.id || 'local',
          name: 'Local Development',
          description: 'Local development environment',
          variables: [
            { key: 'baseUrl', value: 'http://localhost:3001', enabled: true },
            { key: 'apiKey', value: 'your-api-key-here', enabled: true }
          ],
          created_at: new Date().toISOString()
        }
        environments = [defaultEnv]
        localStorage.setItem('edgeman_environments', JSON.stringify(environments))
        setActiveEnv(defaultEnv.id)
      }
      
      setEnvironments(environments)
      console.log('✅ Environments loaded from localStorage:', environments.length)
    } catch (error) {
      console.error('Error loading environments:', error)
      setEnvironments([])
    }
  }

  // Save active environment to localStorage
  useEffect(() => {
    if (activeEnv) {
      localStorage.setItem('edgeman_active_environment', activeEnv)
    }
  }, [activeEnv])

  const handleActivateEnvironment = (envId) => {
    setActiveEnv(envId)
  }

  const handleCreateEnvironment = async () => {
    console.log('🔄 Creating environment...', newEnvironment)
    
    if (!newEnvironment.name.trim()) {
      toast.error('Please enter an environment name')
      return
    }
    
    try {
      const newEnv = {
        id: Date.now().toString(),
        user_id: user?.id || 'local',
        name: newEnvironment.name.trim(),
        description: newEnvironment.description.trim() || '',
        variables: [],
        created_at: new Date().toISOString()
      }
      
      console.log('📝 New environment object:', newEnv)
      console.log('👤 User:', user)
      console.log('🗄️ Supabase available:', !!supabase)
      
      // Try Supabase first
      if (user?.id && supabase) {
        console.log('🚀 Attempting Supabase insert...')
        try {
          const { data, error } = await supabase
            .from('environments')
            .insert({
              user_id: user.id,
              name: newEnv.name,
              description: newEnv.description,
              variables: []
            })
            .select()
            .single()
          
          console.log('📊 Supabase response:', { data, error })
          
          if (error) {
            console.error('❌ Supabase error:', error)
            throw error
          }
          
          if (data) {
            console.log('✅ Environment created in Supabase:', data)
            setEnvironments(prev => [data, ...prev])
            if (!activeEnv) {
              setActiveEnv(data.id)
            }
            
            setNewEnvironment({ name: '', description: '', variables: [] })
            setShowCreateModal(false)
            toast.success('Environment created successfully in Supabase!')
            return
          }
        } catch (err) {
          console.error('❌ Supabase error, falling back to localStorage:', err)
        }
      } else {
        console.log('⚠️ No user or Supabase, using localStorage')
      }
      
      // Fallback to localStorage
      console.log('💾 Using localStorage fallback...')
      const stored = localStorage.getItem('edgeman_environments')
      const environments = stored ? JSON.parse(stored) : []
      environments.unshift(newEnv)
      localStorage.setItem('edgeman_environments', JSON.stringify(environments))
      
      setEnvironments(environments)
      if (!activeEnv) {
        setActiveEnv(newEnv.id)
      }
      
      setNewEnvironment({ name: '', description: '', variables: [] })
      setShowCreateModal(false)
      toast.success('Environment created successfully in localStorage!')
      console.log('✅ Environment created in localStorage:', newEnv.name)
    } catch (error) {
      console.error('❌ Error creating environment:', error)
      toast.error(`Failed to create environment: ${error.message}`)
    }
  }

  const handleEditEnvironment = (env) => {
    setEditingEnvironment({ ...env })
    setShowEditModal(true)
  }

  const handleUpdateEnvironment = async () => {
    if (!editingEnvironment || !editingEnvironment.name.trim()) {
      toast.error('Please enter an environment name')
      return
    }
    
    try {
      const { data, error } = await supabase
        .from('environments')
        .update({
          name: editingEnvironment.name.trim(),
          description: editingEnvironment.description.trim() || '',
          variables: editingEnvironment.variables || []
        })
        .eq('id', editingEnvironment.id)
        .select()
        .single()
      
      if (error) throw error
      
      setEnvironments(prev => prev.map(env => 
        env.id === editingEnvironment.id ? data : env
      ))
      setShowEditModal(false)
      setEditingEnvironment(null)
      toast.success('Environment updated successfully')
      console.log('✅ Environment updated in Supabase')
    } catch (error) {
      console.error('Error updating environment:', error)
      toast.error('Failed to update environment')
    }
  }

  const handleDeleteEnvironment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this environment?')) {
      return
    }
    
    try {
      const { error } = await supabase
        .from('environments')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      
      setEnvironments(prev => prev.filter(e => e.id !== id))
      if (activeEnv === id) {
        const remaining = environments.filter(e => e.id !== id)
        setActiveEnv(remaining.length > 0 ? remaining[0].id : null)
      }
      toast.success('Environment deleted successfully')
      console.log('✅ Environment deleted from Supabase')
    } catch (error) {
      console.error('Error deleting environment:', error)
      toast.error('Failed to delete environment')
    }
  }

  const handleAddVariable = async (envId) => {
    if (!newVariable.key.trim()) {
      toast.error('Please enter a variable key')
      return
    }
    
    const env = environments.find(e => e.id === envId)
    if (!env) return
    
    try {
      // Append new variable to array
      const updatedVariables = [
        ...(env.variables || []),
        { key: newVariable.key.trim(), value: newVariable.value, enabled: true }
      ]
      
      const { data, error } = await supabase
        .from('environments')
        .update({ variables: updatedVariables })
        .eq('id', envId)
        .select()
        .single()
      
      if (error) throw error
      
      setEnvironments(prev => prev.map(e => e.id === envId ? data : e))
      setNewVariable({ key: '', value: '' })
      toast.success('Variable added successfully')
    } catch (error) {
      console.error('Error adding variable:', error)
      toast.error('Failed to add variable')
    }
  }

  const handleEditVariable = async (envId, index) => {
    const env = environments.find(e => e.id === envId)
    if (!env || !env.variables || !env.variables[index]) return
    
    const variable = env.variables[index]
    const newKey = prompt('Enter variable name:', variable.key)
    const newValue = prompt('Enter variable value:', variable.value)
    
    if (newKey && newKey.trim()) {
      try {
        const updatedVariables = [...env.variables]
        updatedVariables[index] = { key: newKey.trim(), value: newValue || '', enabled: variable.enabled }
        
        const { data, error } = await supabase
          .from('environments')
          .update({ variables: updatedVariables })
          .eq('id', envId)
          .select()
          .single()
        
        if (error) throw error
        
        setEnvironments(prev => prev.map(e => e.id === envId ? data : e))
        toast.success('Variable updated successfully')
      } catch (error) {
        console.error('Error editing variable:', error)
        toast.error('Failed to update variable')
      }
    }
  }

  const handleDeleteVariable = async (envId, index) => {
    const env = environments.find(e => e.id === envId)
    if (!env || !env.variables || !env.variables[index]) return
    
    if (!window.confirm(`Delete variable "${env.variables[index].key}"?`)) {
      return
    }
    
    try {
      const updatedVariables = env.variables.filter((_, i) => i !== index)
      
      const { data, error } = await supabase
        .from('environments')
        .update({ variables: updatedVariables })
        .eq('id', envId)
        .select()
        .single()
      
      if (error) throw error
      
      setEnvironments(prev => prev.map(e => e.id === envId ? data : e))
      toast.success('Variable deleted successfully')
    } catch (error) {
      console.error('Error deleting variable:', error)
      toast.error('Failed to delete variable')
    }
  }

  const handleCopyVariable = (value) => {
    navigator.clipboard.writeText(value).then(() => {
      alert('Copied to clipboard!')
    }).catch(() => {
      alert('Failed to copy to clipboard')
    })
  }

  return (
    <>
      <Helmet>
        <title>Environments | EdgeMan</title>
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Environments</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage environment variables and configurations</p>
          </div>
          <div className="flex space-x-3 mt-4 sm:mt-0">
            <button 
              onClick={() => {
                const input = document.createElement('input')
                input.type = 'file'
                input.accept = '.json'
                input.onchange = (e) => {
                  const file = e.target.files[0]
                  if (file) {
                    const reader = new FileReader()
                    reader.onload = (e) => {
                      try {
                        const data = JSON.parse(e.target.result)
                        alert('Environment imported successfully!')
                      } catch (error) {
                        alert('Invalid JSON file')
                      }
                    }
                    reader.readAsText(file)
                  }
                }
                input.click()
              }}
              className="btn-ghost"
            >
              <Upload className="w-4 h-4 mr-2" />
              Import
            </button>
            <button 
              onClick={() => {
                console.log('🔘 New Environment button clicked')
                setShowCreateModal(true)
              }}
              className="btn-primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Environment
            </button>
          </div>
        </div>

        {/* Active Environment Banner */}
        <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              <div>
                <h3 className="font-medium text-primary-900 dark:text-primary-100">
                  Active Environment: {environments.find(env => env.id === activeEnv)?.name || 'None'}
                </h3>
                <p className="text-sm text-primary-700 dark:text-primary-300">
                  All requests will use variables from this environment
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Environments List */}
        <div className="space-y-4">
          {environments.map((environment, index) => (
            <div key={environment.id} className={`bg-white dark:bg-gray-800 rounded-lg border-2 p-6 transition-all duration-200 ${
                  environment.id === activeEnv 
                    ? 'border-primary-500 shadow-lg' 
                    : 'border-gray-200 dark:border-gray-700 hover:shadow-md'
                }`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        environment.id === activeEnv 
                          ? 'bg-primary-100 dark:bg-primary-900/20' 
                          : 'bg-gray-100 dark:bg-gray-700'
                      }`}>
                        <Globe className={`w-5 h-5 ${
                          environment.id === activeEnv 
                            ? 'text-primary-600 dark:text-primary-400' 
                            : 'text-gray-600 dark:text-gray-400'
                        }`} />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-gray-900 dark:text-white">{environment.name}</h3>
                          {environment.id === activeEnv && (
                            <span className="px-2 py-1 text-xs font-medium bg-primary-100 dark:bg-primary-900/20 text-primary-800 dark:text-primary-200 rounded-full">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{environment.description}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {environment.id !== activeEnv && (
                        <button 
                          onClick={() => handleActivateEnvironment(environment.id)}
                          className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
                        >
                          Activate
                        </button>
                      )}
                      <button 
                        onClick={() => handleEditEnvironment(environment)}
                        className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                        title="Edit Environment"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleCopyVariable(JSON.stringify(environment.variables, null, 2))}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        title="Copy Variables"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          const dataStr = JSON.stringify(environment, null, 2)
                          const dataBlob = new Blob([dataStr], {type: 'application/json'})
                          const url = URL.createObjectURL(dataBlob)
                          const link = document.createElement('a')
                          link.href = url
                          link.download = `${environment.name}.json`
                          link.click()
                        }}
                        className="text-gray-400 hover:text-green-600 dark:hover:text-green-400"
                        title="Download Environment"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteEnvironment(environment.id)}
                        className="text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                        title="Delete Environment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Variables */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                      Variables ({(environment.variables || []).length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(environment.variables || []).map((variable, index) => (
                        <div key={index} className="bg-gray-50 dark:bg-gray-700/50 rounded-md p-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-mono text-gray-900 dark:text-white font-medium">{variable.key}</span>
                            <div className="flex items-center space-x-1">
                              <button 
                                onClick={() => handleEditVariable(environment.id, index)}
                                className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                                title="Edit Variable"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                              <button 
                                onClick={() => handleCopyVariable(variable.value)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                title="Copy Value"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              <button 
                                onClick={() => handleDeleteVariable(environment.id, index)}
                                className="text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                                title="Delete Variable"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <span className="text-sm font-mono text-gray-600 dark:text-gray-400 break-all">
                            {variable.value || '<empty>'}
                          </span>
                        </div>
                      ))}
                      
                      {/* Add Variable Form */}
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-md p-3 border-2 border-dashed border-gray-300 dark:border-gray-600">
                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="Variable name"
                            value={newVariable.key}
                            onChange={(e) => setNewVariable(prev => ({ ...prev, key: e.target.value }))}
                            className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                          />
                          <input
                            type="text"
                            placeholder="Variable value"
                            value={newVariable.value}
                            onChange={(e) => setNewVariable(prev => ({ ...prev, value: e.target.value }))}
                            className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                          />
                          <button
                            onClick={() => handleAddVariable(environment.id)}
                            disabled={!newVariable.key.trim()}
                            className="w-full px-2 py-1 text-sm bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Add Variable
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Created {new Date(environment.created_at).toLocaleDateString()}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {(environment.variables || []).length} variables
                    </span>
                  </div>
                </div>
            ))}
          </div>

        {environments.length === 0 && (
          <div className="text-center py-12">
            <Globe className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No environments found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Create your first environment to manage variables and configurations
            </p>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Environment
            </button>
          </div>
        )}

        {/* Create Environment Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Create New Environment</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Environment Name *
                  </label>
                  <input
                    type="text"
                    value={newEnvironment.name}
                    onChange={(e) => setNewEnvironment(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter environment name"
                    autoFocus
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newEnvironment.description}
                    onChange={(e) => setNewEnvironment(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter environment description"
                    rows="3"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowCreateModal(false)
                    setNewEnvironment({ name: '', description: '', variables: [] })
                  }}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('🔘 Create Environment button clicked')
                    console.log('📝 Current newEnvironment state:', newEnvironment)
                    console.log('✅ Button enabled:', !!newEnvironment.name.trim())
                    handleCreateEnvironment()
                  }}
                  disabled={!newEnvironment.name.trim()}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Environment
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Environment Modal */}
        {showEditModal && editingEnvironment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Edit Environment</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Environment Name *
                  </label>
                  <input
                    type="text"
                    value={editingEnvironment.name}
                    onChange={(e) => setEditingEnvironment(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter environment name"
                    autoFocus
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    value={editingEnvironment.description}
                    onChange={(e) => setEditingEnvironment(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter environment description"
                    rows="3"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowEditModal(false)
                    setEditingEnvironment(null)
                  }}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateEnvironment}
                  disabled={!editingEnvironment.name.trim()}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Update Environment
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default EnvironmentsPage
