import { useState, useEffect } from 'react'
import { 
  Send, 
  Plus, 
  Folder, 
  History, 
  X, 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Code, 
  FolderPlus, 
  Loader2, 
  Trash2,
  Play
} from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'
import toast from 'react-hot-toast'
import EnvironmentSelector from '../../components/EnvironmentSelector'

const RequestBuilderPage = () => {
  const { user } = useAuthStore()
  const [request, setRequest] = useState({
    method: 'GET',
    url: '',
    headers: [{ key: '', value: '', enabled: true }],
    params: [{ key: '', value: '', enabled: true }],
    body: '',
    bodyType: 'json'
  })
  
  const [response, setResponse] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('params')
  const [responseTab, setResponseTab] = useState('body')
  
  // Sidebar states
  const [showCollectionsSidebar, setShowCollectionsSidebar] = useState(false)
  const [showHistorySidebar, setShowHistorySidebar] = useState(false)
  
  // Collection-related state
  const [collections, setCollections] = useState([])
  const [expandedCollections, setExpandedCollections] = useState({})
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [saveToCollection, setSaveToCollection] = useState({
    collectionId: '',
    requestName: ''
  })

  // History state
  const [history, setHistory] = useState([])
  
  // Environment state
  const [activeEnvironment, setActiveEnvironment] = useState(null)
  
  // Collection management
  const [showCreateCollectionModal, setShowCreateCollectionModal] = useState(false)
  const [newCollection, setNewCollection] = useState({ name: '', description: '', color: '#3B82F6' })

  const httpMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']
  const bodyTypes = ['none', 'json', 'form-data', 'x-www-form-urlencoded', 'raw', 'binary']

  // Replace environment variables in a string
  const replaceEnvVariables = (str) => {
    if (!str || !activeEnvironment?.variables) return str
    
    let result = str
    const variables = activeEnvironment.variables
    
    // Replace {{variableName}} with actual values
    if (Array.isArray(variables)) {
      variables.forEach(variable => {
        if (variable.key && variable.value && variable.enabled !== false) {
          const regex = new RegExp(`{{\\s*${variable.key}\\s*}}`, 'g')
          result = result.replace(regex, variable.value)
        }
      })
    } else {
      // Fallback for object format
      Object.keys(variables).forEach(key => {
        const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g')
        result = result.replace(regex, variables[key])
      })
    }
    
    return result
  }

  const handleSendRequest = async () => {
    if (!request.url) {
      toast.error('Please enter a URL')
      return
    }

    setIsLoading(true)
    setResponse(null)
    
    const startTime = Date.now()
    
    try {
      // Build headers with environment variable replacement
      const headers = {}
      request.headers.forEach(header => {
        if (header.enabled && header.key && header.value) {
          headers[header.key] = replaceEnvVariables(header.value)
        }
      })

      // Build URL with params and environment variable replacement
      let url = replaceEnvVariables(request.url.trim())
      
      if (!url || url.length < 3) {
        throw new Error('Please enter a valid URL')
      }
      
      // Add protocol if missing
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        if (url.startsWith('localhost') || url.startsWith('127.0.0.1')) {
          url = 'http://' + url
        } else if (url.includes('.') || url.includes(':')) {
          url = 'https://' + url
        } else {
          throw new Error('Please enter a valid URL (e.g., google.com or localhost:3000)')
        }
      }
      
      const enabledParams = request.params.filter(p => p.enabled && p.key)
      if (enabledParams.length > 0) {
        const searchParams = new URLSearchParams()
        enabledParams.forEach(param => {
          searchParams.append(param.key, replaceEnvVariables(param.value))
        })
        url += (url.includes('?') ? '&' : '?') + searchParams.toString()
      }

      // Prepare request options
      const options = {
        method: request.method,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      }

      // Add body for non-GET requests with environment variable replacement
      if (request.method !== 'GET' && request.method !== 'HEAD' && request.body) {
        if (request.bodyType === 'json') {
          try {
            const bodyWithEnv = replaceEnvVariables(request.body)
            JSON.parse(bodyWithEnv) // Validate JSON
            options.body = bodyWithEnv
          } catch (e) {
            throw new Error('Invalid JSON in request body')
          }
        } else {
          options.body = replaceEnvVariables(request.body)
        }
      }

      console.log('Sending request:', { url, options })

      const fetchResponse = await fetch(url, options)
      const endTime = Date.now()
      const responseTime = endTime - startTime

      let responseBody
      const contentType = fetchResponse.headers.get('content-type')
      
      if (contentType && contentType.includes('application/json')) {
        responseBody = await fetchResponse.json()
      } else {
        responseBody = await fetchResponse.text()
      }

      const responseHeaders = {}
      fetchResponse.headers.forEach((value, key) => {
        responseHeaders[key] = value
      })

      setResponse({
        status: fetchResponse.status,
        statusText: fetchResponse.statusText,
        headers: responseHeaders,
        body: responseBody,
        time: responseTime,
        size: JSON.stringify(responseBody).length
      })

      // Save to Supabase request history
      if (user?.id && supabase) {
        try {
          const { error } = await supabase
            .from('request_history')
            .insert({
              user_id: user.id,
              name: `${request.method} ${request.url}`,
              method: request.method,
              url: request.url,
              response_status: fetchResponse.status,
              response_time: responseTime,
              headers: request.headers.filter(h => h.enabled && h.key),
              params: request.params.filter(p => p.enabled && p.key),
              body: request.body ? { content: request.body, type: request.bodyType } : {},
              response_headers: responseHeaders,
              response_body: typeof responseBody === 'string' ? responseBody : JSON.stringify(responseBody),
              response_size: JSON.stringify(responseBody).length
            })
          
          if (error) {
            console.error('Error saving to history:', error)
          } else {
            console.log('✅ Request saved to Supabase')
            loadHistory() // Refresh history
          }
        } catch (error) {
          console.error('Error saving to history:', error)
        }
      }

    } catch (error) {
      console.error('Request failed:', error)
      const errorTime = Date.now() - startTime
      
      setResponse({
        error: true,
        message: error.message,
        time: errorTime
      })
      
      // Save failed request to Supabase
      if (user?.id && supabase) {
        try {
          await supabase
            .from('request_history')
            .insert({
              user_id: user.id,
              name: `${request.method} ${request.url || 'Unknown'}`,
              method: request.method,
              url: request.url || 'Unknown',
              response_status: 0,
              response_time: errorTime,
              headers: request.headers.filter(h => h.enabled && h.key),
              params: request.params.filter(p => p.enabled && p.key),
              body: request.body ? { content: request.body, type: request.bodyType } : {},
              response_body: JSON.stringify({ error: error.message })
            })
          
          console.log('❌ Failed request saved to Supabase')
          loadHistory() // Refresh history
        } catch (saveError) {
          console.error('Error saving failed request:', saveError)
        }
      }
    } finally {
      setIsLoading(false)
    }
  }

  const loadCollections = async () => {
    if (!user?.id || !supabase) return
    
    try {
      const { data, error } = await supabase
        .from('collections')
        .select(`
          *,
          collection_items (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      setCollections(data || [])
      console.log('✅ Collections loaded from Supabase:', data?.length || 0)
    } catch (error) {
      console.error('Error loading collections:', error)
      toast.error('Failed to load collections')
      setCollections([])
    }
  }

  const loadHistory = async () => {
    if (!user?.id || !supabase) return
    
    try {
      const { data, error } = await supabase
        .from('request_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)
      
      if (error) throw error
      
      setHistory(data || [])
      console.log('✅ History loaded from Supabase:', data?.length || 0)
    } catch (error) {
      console.error('Error loading history:', error)
    }
  }

  const createCollection = async () => {
    if (!user?.id || !newCollection.name.trim() || !supabase) {
      toast.error('Please enter a collection name')
      return
    }

    try {
      const { data, error } = await supabase
        .from('collections')
        .insert({
          user_id: user.id,
          name: newCollection.name.trim(),
          description: newCollection.description.trim(),
          color: newCollection.color
        })
        .select()
        .single()

      if (error) throw error

      toast.success('Collection created successfully!')
      setShowCreateCollectionModal(false)
      setNewCollection({ name: '', description: '', color: '#3B82F6' })
      loadCollections() // Refresh collections
      console.log('✅ Collection created:', data.name)
    } catch (error) {
      console.error('Error creating collection:', error)
      toast.error('Failed to create collection')
    }
  }

  const deleteCollection = async (collectionId, collectionName) => {
    if (!window.confirm(`Are you sure you want to delete "${collectionName}" and all its requests?`)) return
    
    if (!supabase) {
      toast.error('Database not available')
      return
    }

    try {
      const { error } = await supabase
        .from('collections')
        .delete()
        .eq('id', collectionId)
        .eq('user_id', user.id)

      if (error) throw error

      toast.success('Collection deleted successfully')
      loadCollections() // Refresh collections
      console.log('✅ Collection deleted:', collectionName)
    } catch (error) {
      console.error('Error deleting collection:', error)
      toast.error('Failed to delete collection')
    }
  }

  const clearHistory = async () => {
    if (!window.confirm('Are you sure you want to clear all request history?')) return
    
    if (!supabase) {
      toast.error('Database not available')
      return
    }

    try {
      const { error } = await supabase
        .from('request_history')
        .delete()
        .eq('user_id', user.id)

      if (error) throw error

      toast.success('History cleared successfully')
      setHistory([])
      console.log('✅ History cleared')
    } catch (error) {
      console.error('Error clearing history:', error)
      toast.error('Failed to clear history')
    }
  }

  const loadRequestFromCollectionItem = (item) => {
    setRequest({
      method: item.method || 'GET',
      url: item.url || '',
      headers: item.headers || [{ key: '', value: '', enabled: true }],
      params: item.params || [{ key: '', value: '', enabled: true }],
      body: item.body || '',
      bodyType: item.body_type || 'json'
    })
    
    // If the item has a saved response, show it
    if (item.response_body) {
      try {
        const body = typeof item.response_body === 'string' ? JSON.parse(item.response_body) : item.response_body
        setResponse({
          status: item.response_status || 200,
          statusText: 'OK',
          headers: {},
          body: body,
          time: item.response_time || 0,
          size: JSON.stringify(body).length
        })
      } catch (e) {
        // If parsing fails, just load the request
      }
    }
    
    toast.success(`Loaded: ${item.name}`)
    setShowCollectionsSidebar(false)
  }

  const loadRequestFromHistory = (historyItem) => {
    setRequest({
      method: historyItem.method || 'GET',
      url: historyItem.url || '',
      headers: historyItem.headers || [{ key: '', value: '', enabled: true }],
      params: historyItem.params || [{ key: '', value: '', enabled: true }],
      body: historyItem.body?.content || '',
      bodyType: historyItem.body?.type || 'json'
    })
    
    toast.success(`Loaded from history`)
    setShowHistorySidebar(false)
  }

  const handleSaveToCollection = () => {
    if (!request.url) {
      toast.error('Please enter a URL before saving')
      return
    }
    
    let defaultName = `${request.method} ${request.url}`
    try {
      const urlObj = new URL(request.url)
      defaultName = `${request.method} ${urlObj.pathname || urlObj.hostname}`
    } catch {
      // If URL parsing fails, use the original URL
    }
    
    setSaveToCollection({
      collectionId: '',
      requestName: defaultName
    })
    setShowSaveModal(true)
  }

  const saveRequestToCollection = async () => {
    if (!user?.id || !saveToCollection.collectionId || !saveToCollection.requestName.trim() || !supabase) {
      toast.error('Please select a collection and enter a request name')
      return
    }

    try {
      const collectionItem = {
        collection_id: saveToCollection.collectionId,
        name: saveToCollection.requestName.trim(),
        method: request.method,
        url: request.url,
        headers: request.headers.filter(h => h.enabled && h.key),
        params: request.params.filter(p => p.enabled && p.key),
        body: request.body,
        body_type: request.bodyType,
        response_status: response?.status || null,
        response_body: response?.body || null,
        response_time: response?.time || null
      }
      
      const { data, error } = await supabase
        .from('collection_items')
        .insert(collectionItem)
        .select()
      
      if (error) throw error
      
      toast.success('Request saved to collection successfully!')
      setShowSaveModal(false)
      setSaveToCollection({ collectionId: '', requestName: '' })
      loadCollections() // Refresh collections
      console.log('✅ Request saved to Supabase collection:', collectionItem.name)
      
    } catch (error) {
      console.error('Error saving to collection:', error)
      toast.error('Error saving request to collection')
    }
  }

  const addHeader = () => {
    setRequest(prev => ({
      ...prev,
      headers: [...prev.headers, { key: '', value: '', enabled: true }]
    }))
  }

  const updateHeader = (index, field, value) => {
    setRequest(prev => ({
      ...prev,
      headers: prev.headers.map((header, i) => 
        i === index ? { ...header, [field]: value } : header
      )
    }))
  }

  const removeHeader = (index) => {
    setRequest(prev => ({
      ...prev,
      headers: prev.headers.filter((_, i) => i !== index)
    }))
  }

  const addParam = () => {
    setRequest(prev => ({
      ...prev,
      params: [...prev.params, { key: '', value: '', enabled: true }]
    }))
  }

  const updateParam = (index, field, value) => {
    setRequest(prev => ({
      ...prev,
      params: prev.params.map((param, i) => 
        i === index ? { ...param, [field]: value } : param
      )
    }))
  }

  const removeParam = (index) => {
    setRequest(prev => ({
      ...prev,
      params: prev.params.filter((_, i) => i !== index)
    }))
  }

  const getStatusColor = (status) => {
    if (status >= 200 && status < 300) return 'text-green-600 dark:text-green-400'
    if (status >= 300 && status < 400) return 'text-yellow-600 dark:text-yellow-400'
    if (status >= 400 && status < 500) return 'text-orange-600 dark:text-orange-400'
    if (status >= 500) return 'text-red-600 dark:text-red-400'
    return 'text-gray-600 dark:text-gray-400'
  }

  const formatResponseSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const toggleCollection = (collectionId) => {
    setExpandedCollections(prev => ({
      ...prev,
      [collectionId]: !prev[collectionId]
    }))
  }

  const formatJSON = () => {
    if (request.bodyType === 'json' && request.body.trim()) {
      try {
        const formatted = JSON.stringify(JSON.parse(request.body), null, 2)
        setRequest(prev => ({ ...prev, body: formatted }))
        toast.success('JSON formatted successfully!')
      } catch (error) {
        toast.error('Invalid JSON format')
      }
    }
  }

  // Load collections and history when user changes
  useEffect(() => {
    if (user?.id) {
      loadCollections()
      loadHistory()
    }
  }, [user])

  return (
    <>
      <Helmet>
        <title>Request Builder | EdgeMan</title>
        <meta name="description" content="Build and test API requests" />
      </Helmet>

      <div className="h-full flex">
        {/* Collections Sidebar */}
        {showCollectionsSidebar && (
          <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                  <Folder className="w-5 h-5 mr-2" />
                  Collections
                </h3>
                <button
                  onClick={() => setShowCollectionsSidebar(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <button
                onClick={() => setShowCreateCollectionModal(true)}
                className="w-full btn-primary text-sm py-2 flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>New Collection</span>
              </button>
            </div>
            
            <div className="p-4">
              {collections.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Folder className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No collections yet</p>
                  <p className="text-sm">Save requests to create collections</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {collections.map(collection => (
                    <div key={collection.id} className="border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center">
                        <button
                          onClick={() => toggleCollection(collection.id)}
                          className="flex-1 flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-l-lg transition-colors"
                        >
                          <div className="flex items-center space-x-2">
                            <ChevronRight className={`w-4 h-4 transition-transform ${expandedCollections[collection.id] ? 'rotate-90' : ''}`} />
                            <Folder className="w-4 h-4 text-blue-500" />
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {collection.name}
                            </span>
                          </div>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {collection.collection_items?.length || 0}
                          </span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteCollection(collection.id, collection.name)
                          }}
                          className="p-3 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-r-lg transition-colors"
                          title="Delete Collection"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {expandedCollections[collection.id] && collection.collection_items && (
                        <div className="border-t border-gray-200 dark:border-gray-700">
                          {collection.collection_items.map(item => (
                            <button
                              key={item.id}
                              onClick={() => loadRequestFromCollectionItem(item)}
                              className="w-full flex items-center justify-between p-3 pl-8 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                            >
                              <div className="flex items-center space-x-2 flex-1 min-w-0">
                                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                                  item.method === 'GET' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                  item.method === 'POST' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                  item.method === 'PUT' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                  item.method === 'DELETE' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                  'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                                }`}>
                                  {item.method}
                                </span>
                                <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                                  {item.name}
                                </span>
                              </div>
                              <Play className="w-3 h-3 text-gray-400 flex-shrink-0 ml-2" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* History Sidebar */}
        {showHistorySidebar && (
          <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                  <History className="w-5 h-5 mr-2" />
                  History
                </h3>
                <button
                  onClick={() => setShowHistorySidebar(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {history.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="w-full btn-ghost text-sm py-2 flex items-center justify-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear History</span>
                </button>
              )}
            </div>
            
            <div className="p-4">
              {history.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No history yet</p>
                  <p className="text-sm">Send requests to build history</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {history.map(item => (
                    <button
                      key={item.id}
                      onClick={() => loadRequestFromHistory(item)}
                      className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                          item.method === 'GET' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                          item.method === 'POST' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                          item.method === 'PUT' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                          item.method === 'DELETE' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                          'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                        }`}>
                          {item.method}
                        </span>
                        <span className={`text-xs font-medium ${getStatusColor(item.response_status)}`}>
                          {item.response_status || 'Error'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 truncate mb-1">
                        {item.url}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>{item.response_time}ms</span>
                        <span>{new Date(item.created_at).toLocaleTimeString()}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Request Section */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 overflow-y-auto">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setShowCollectionsSidebar(!showCollectionsSidebar)
                    setShowHistorySidebar(false)
                  }}
                  className={`btn-ghost px-3 py-2 flex items-center space-x-2 ${showCollectionsSidebar ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
                >
                  <Folder className="w-4 h-4" />
                  <span>Collections</span>
                </button>
                <button
                  onClick={() => {
                    setShowHistorySidebar(!showHistorySidebar)
                    setShowCollectionsSidebar(false)
                  }}
                  className={`btn-ghost px-3 py-2 flex items-center space-x-2 ${showHistorySidebar ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
                >
                  <History className="w-4 h-4" />
                  <span>History</span>
                </button>
              </div>
              
              {activeEnvironment && (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium">Environment:</span> {activeEnvironment.name}
                </div>
              )}
            </div>

            {/* Environment Selector */}
            <div className="mb-4">
              <EnvironmentSelector onEnvironmentChange={setActiveEnvironment} />
            </div>
            
            {/* Environment Variables Display */}
            {activeEnvironment && (
              <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                    Environment: {activeEnvironment.name}
                  </span>
                </div>
                <div className="text-xs text-blue-600 dark:text-blue-400">
                  Variables: {Array.isArray(activeEnvironment.variables) 
                    ? activeEnvironment.variables.map(v => `{{${v.key}}}`).join(', ') || 'None'
                    : Object.keys(activeEnvironment.variables || {}).map(key => `{{${key}}}`).join(', ') || 'None'
                  }
                </div>
              </div>
            )}

            {/* URL Bar */}
            <div className="flex items-center space-x-4 mb-6">
              <select
                value={request.method}
                onChange={(e) => setRequest(prev => ({ ...prev, method: e.target.value }))}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {httpMethods.map(method => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
              
              <div className="flex-1">
                <input
                  type="text"
                  value={request.url}
                  onChange={(e) => setRequest(prev => ({ ...prev, url: e.target.value }))}
                  placeholder="Enter request URL (use {{variableName}} for env variables)"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={handleSendRequest}
                  disabled={isLoading || !request.url}
                  className="btn-primary px-6 py-2 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>{isLoading ? 'Sending...' : 'Send'}</span>
                </button>
                
                <button
                  onClick={handleSaveToCollection}
                  disabled={!request.url || !user?.id}
                  className="btn-ghost px-4 py-2 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Save to Collection"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>Save</span>
                </button>
              </div>
            </div>

            {/* Request Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav className="-mb-px flex space-x-8">
                {['params', 'headers', 'body'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                      activeTab === tab
                        ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="mt-6">
              {/* Params Tab */}
              {activeTab === 'params' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Query Parameters</h3>
                    <button
                      onClick={addParam}
                      className="btn-ghost text-sm flex items-center space-x-1"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Parameter</span>
                    </button>
                  </div>
                  
                  {request.params.length > 0 ? (
                    <div className="space-y-2">
                      {request.params.map((param, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={param.enabled}
                            onChange={(e) => updateParam(index, 'enabled', e.target.checked)}
                            className="rounded border-gray-300 dark:border-gray-600"
                          />
                          <input
                            type="text"
                            value={param.key}
                            onChange={(e) => updateParam(index, 'key', e.target.value)}
                            placeholder="Key"
                            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          />
                          <input
                            type="text"
                            value={param.value}
                            onChange={(e) => updateParam(index, 'value', e.target.value)}
                            placeholder="Value (use {{var}})"
                            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          />
                          <button
                            onClick={() => removeParam(index)}
                            className="p-2 text-red-600 hover:text-red-700 dark:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                      No parameters added yet. Click "Add Parameter" to get started.
                    </p>
                  )}
                </div>
              )}

              {/* Headers Tab */}
              {activeTab === 'headers' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Headers</h3>
                    <button
                      onClick={addHeader}
                      className="btn-ghost text-sm flex items-center space-x-1"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Header</span>
                    </button>
                  </div>
                  
                  {request.headers.length > 0 ? (
                    <div className="space-y-2">
                      {request.headers.map((header, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={header.enabled}
                            onChange={(e) => updateHeader(index, 'enabled', e.target.checked)}
                            className="rounded border-gray-300 dark:border-gray-600"
                          />
                          <input
                            type="text"
                            value={header.key}
                            onChange={(e) => updateHeader(index, 'key', e.target.value)}
                            placeholder="Header name"
                            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          />
                          <input
                            type="text"
                            value={header.value}
                            onChange={(e) => updateHeader(index, 'value', e.target.value)}
                            placeholder="Header value (use {{var}})"
                            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          />
                          <button
                            onClick={() => removeHeader(index)}
                            className="p-2 text-red-600 hover:text-red-700 dark:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                      No headers added yet. Click "Add Header" to get started.
                    </p>
                  )}
                </div>
              )}

              {/* Body Tab */}
              {activeTab === 'body' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">Request Body</h3>
                      <select
                        value={request.bodyType}
                        onChange={(e) => setRequest(prev => ({ ...prev, bodyType: e.target.value }))}
                        className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      >
                        {bodyTypes.map(type => (
                          <option key={type} value={type}>
                            {type === 'x-www-form-urlencoded' ? 'form-urlencoded' : type}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    {request.bodyType === 'json' && (
                      <button
                        onClick={formatJSON}
                        className="btn-ghost text-sm flex items-center space-x-1"
                        type="button"
                      >
                        <Code className="w-4 h-4" />
                        <span>Format JSON</span>
                      </button>
                    )}
                  </div>

                  {request.bodyType !== 'none' ? (
                    <div>
                      <textarea
                        value={request.body}
                        onChange={(e) => setRequest(prev => ({ ...prev, body: e.target.value }))}
                        onBlur={(e) => {
                          // Auto-format JSON on blur
                          if (request.bodyType === 'json' && e.target.value.trim()) {
                            try {
                              const formatted = JSON.stringify(JSON.parse(e.target.value), null, 2)
                              setRequest(prev => ({ ...prev, body: formatted }))
                            } catch (error) {
                              // Invalid JSON, keep as is
                            }
                          }
                        }}
                        placeholder={request.bodyType === 'json' ? 
                          '{\n  "key": "value",\n  "token": "{{apiToken}}"\n}' : 
                          'Enter request body content (use {{var}} for env variables)'
                        }
                        className="w-full h-64 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm"
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Content-Type: {request.bodyType === 'json' ? 'application/json' : 'text/plain'} • Auto-formats on blur
                      </p>
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                      This request does not have a body.
                    </p>
                  )}
                </div>
              )}

            </div>
          </div>

          {/* Response Section */}
          <div className="flex-1 bg-gray-50 dark:bg-gray-900 p-6 overflow-y-auto">
            {response ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 h-full flex flex-col">
                {/* Response Header */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Status:</span>
                        <span className={`text-sm font-medium ${response.error ? 'text-red-600' : getStatusColor(response.status)}`}>
                          {response.error ? 'Error' : `${response.status} ${response.statusText}`}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {response.time}ms
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Size:</span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {response.size ? formatResponseSize(response.size) : 'N/A'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {!response.error && response.status >= 200 && response.status < 300 && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                      {(response.error || response.status >= 400) && (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Response Tabs */}
                <div className="border-b border-gray-200 dark:border-gray-700">
                  <nav className="flex space-x-8 px-4">
                    {['body', 'headers'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setResponseTab(tab)}
                        className={`py-3 px-1 border-b-2 font-medium text-sm capitalize ${
                          responseTab === tab
                            ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                            : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </nav>
                </div>

                {/* Response Content */}
                <div className="flex-1 p-4 overflow-auto">
                  {responseTab === 'body' && (
                    <div className="h-full">
                      {response.error ? (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                          <div className="flex items-center space-x-2 mb-2">
                            <XCircle className="w-5 h-5 text-red-500" />
                            <h3 className="font-medium text-red-800 dark:text-red-200">Request Failed</h3>
                          </div>
                          <p className="text-red-700 dark:text-red-300">{response.message}</p>
                        </div>
                      ) : typeof response.body === 'object' ? (
                        <pre className="text-sm text-gray-900 dark:text-white font-mono whitespace-pre-wrap bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                          {JSON.stringify(response.body, null, 2)}
                        </pre>
                      ) : (
                        <pre className="text-sm text-gray-900 dark:text-white font-mono whitespace-pre-wrap bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                          {response.body || 'No response body'}
                        </pre>
                      )}
                    </div>
                  )}

                  {responseTab === 'headers' && (
                    <div className="space-y-2">
                      {response.headers && Object.keys(response.headers).length > 0 ? (
                        Object.entries(response.headers).map(([key, value]) => (
                          <div key={key} className="flex items-start space-x-4 py-2 border-b border-gray-100 dark:border-gray-700">
                            <span className="text-sm font-medium text-gray-900 dark:text-white min-w-0 flex-1">
                              {key}:
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-400 min-w-0 flex-1 break-all">
                              {value}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                          No response headers
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 h-full flex items-center justify-center">
                <div className="text-center">
                  <Send className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Ready to send your request
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Enter a URL and click Send to see the response here
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Save to Collection Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Save to Collection
              </h3>
              <button
                onClick={() => setShowSaveModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Request Name
                </label>
                <input
                  type="text"
                  value={saveToCollection.requestName}
                  onChange={(e) => setSaveToCollection(prev => ({ ...prev, requestName: e.target.value }))}
                  placeholder="Enter request name"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Collection
                </label>
                <select
                  value={saveToCollection.collectionId}
                  onChange={(e) => setSaveToCollection(prev => ({ ...prev, collectionId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select a collection</option>
                  {collections.map(collection => (
                    <option key={collection.id} value={collection.id}>
                      {collection.name}
                    </option>
                  ))}
                </select>
                
                {collections.length === 0 && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    No collections found. Go to Collections page to create one.
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowSaveModal(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveRequestToCollection}
                disabled={!saveToCollection.collectionId || !saveToCollection.requestName.trim()}
                className="btn-primary px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Collection Modal */}
      {showCreateCollectionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Create New Collection</h3>
              <button
                onClick={() => {
                  setShowCreateCollectionModal(false)
                  setNewCollection({ name: '', description: '', color: '#3B82F6' })
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Collection Name *
                </label>
                <input
                  type="text"
                  value={newCollection.name}
                  onChange={(e) => setNewCollection(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter collection name"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={newCollection.description}
                  onChange={(e) => setNewCollection(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Optional description"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Color
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={newCollection.color}
                    onChange={(e) => setNewCollection(prev => ({ ...prev, color: e.target.value }))}
                    className="w-12 h-8 border border-gray-300 dark:border-gray-600 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={newCollection.color}
                    onChange={(e) => setNewCollection(prev => ({ ...prev, color: e.target.value }))}
                    placeholder="#3B82F6"
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowCreateCollectionModal(false)
                  setNewCollection({ name: '', description: '', color: '#3B82F6' })
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createCollection}
                disabled={!newCollection.name.trim()}
                className="btn-primary px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Collection
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default RequestBuilderPage
