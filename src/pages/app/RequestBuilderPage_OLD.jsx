import { useState, useEffect } from 'react'
import { 
  Send, 
  Plus, 
  Trash2, 
  ChevronDown,
  AlertCircle,
  Check,
  Copy,
  Clock,
  Save,
  Loader2,
  Code,
  CheckCircle,
  XCircle,
  FolderPlus,
  X
} from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'
import toast from 'react-hot-toast'
import EnvironmentSelector from '../../components/EnvironmentSelector'

const RequestBuilderPage = () => {
  const { user, session } = useAuthStore()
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
  const [showAuthToken, setShowAuthToken] = useState(false)
  
  // Collection-related state
  const [collections, setCollections] = useState([])
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [saveToCollection, setSaveToCollection] = useState({
    collectionId: '',
    requestName: ''
  })

  const httpMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']
  const bodyTypes = ['none', 'json', 'form-data', 'x-www-form-urlencoded', 'raw', 'binary']
  const authTypes = ['none', 'bearer', 'basic', 'api-key']

  const handleSendRequest = async () => {
    if (!request.url) {
      alert('Please enter a URL')
      return
    }

    setIsLoading(true)
    setResponse(null)
    
    const startTime = Date.now()
    
    try {
      // Build headers
      const headers = {}
      request.headers.forEach(header => {
        if (header.enabled && header.key && header.value) {
          headers[header.key] = header.value
        }
      })

      // Build URL with params - ensure it has a protocol
      let url = request.url.trim()
      
      // Validate URL is not empty or invalid
      if (!url || url.length < 3) {
        throw new Error('Please enter a valid URL')
      }
      
      // Add protocol if missing
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        // For localhost, use http, for others use https
        if (url.startsWith('localhost') || url.startsWith('127.0.0.1')) {
          url = 'http://' + url
        } else if (url.includes('.') || url.includes(':')) {
          // Only add https if it looks like a valid domain/IP
          url = 'https://' + url
        } else {
          throw new Error('Please enter a valid URL (e.g., google.com or localhost:3000)')
        }
      }
      
      const enabledParams = request.params.filter(p => p.enabled && p.key)
      if (enabledParams.length > 0) {
        const searchParams = new URLSearchParams()
        enabledParams.forEach(param => {
          searchParams.append(param.key, param.value)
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

      // Add body for non-GET requests
      if (request.method !== 'GET' && request.method !== 'HEAD' && request.body) {
        if (request.bodyType === 'json') {
          try {
            JSON.parse(request.body) // Validate JSON
            options.body = request.body
          } catch (e) {
            throw new Error('Invalid JSON in request body')
          }
        } else {
          options.body = request.body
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
      if (user?.id) {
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
      if (user?.id) {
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
        } catch (saveError) {
          console.error('Error saving failed request:', saveError)
        }
      }
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch collections when user changes
  useEffect(() => {
    if (user?.id) {
      fetchCollections()
    }
  }, [user])

  const fetchCollections = async () => {
    if (!user?.id) return
    
    try {
      // Load collections from Supabase
      const { data, error } = await supabase
        .from('collections')
        .select('*')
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

  const handleSaveToCollection = () => {
    if (!request.url) {
      alert('Please enter a URL before saving')
      return
    }
    
    // Set default request name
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
    if (!user?.id || !saveToCollection.collectionId || !saveToCollection.requestName.trim()) {
      toast.error('Please select a collection and enter a request name')
      return
    }

    try {
      // Create collection item with API response
      const collectionItem = {
        collection_id: saveToCollection.collectionId,
        user_id: user.id,
        name: saveToCollection.requestName.trim(),
        method: request.method,
        url: request.url,
        headers: request.headers.filter(h => h.enabled && h.key),
        params: request.params.filter(p => p.enabled && p.key),
        body: request.body,
        body_type: request.bodyType,
        // Save API result with request (like Postman)
        response_status: response?.status || null,
        response_body: response?.body || null,
        response_time: response?.time || null
      }
      
      // Save to Supabase
      const { data, error } = await supabase
        .from('collection_items')
        .insert(collectionItem)
        .select()
      
      if (error) throw error
      
      toast.success('Request saved to collection successfully!')
      setShowSaveModal(false)
      setSaveToCollection({ collectionId: '', requestName: '' })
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

  const handleSaveRequest = async () => {
    if (!user?.id) {
      toast.error('Please log in to save requests')
      return
    }
    
    try {
      // Get user's collections
      const { data: collections, error: collectionsError } = await supabase
        .from('collections')
        .select('id, name')
        .eq('user_id', user.id)
        .limit(1)
        .order('created_at', { ascending: false })
      
      if (collectionsError) throw collectionsError
      
      if (collections.length === 0) {
        // Create a default collection if none exists
        const { data: newCollection, error: createError } = await supabase
          .from('collections')
          .insert({
            user_id: user.id,
            name: 'My Collection',
            description: 'Default collection',
            color: 'bg-blue-500'
          })
          .select()
          .single()
        
        if (createError) throw createError
        
        // Use the new collection
        const requestName = prompt('Enter request name:') || `${request.method} ${request.url}`
        if (requestName) {
          await saveToNewCollection(newCollection.id, requestName)
        }
      } else {
        // Use existing collection
        const requestName = prompt('Enter request name:') || `${request.method} ${request.url}`
        if (requestName) {
          await saveToNewCollection(collections[0].id, requestName)
        }
      }
    } catch (error) {
      console.error('Error saving request:', error)
      toast.error('Failed to save request')
    }
  }
  
  const saveToNewCollection = async (collectionId, requestName) => {
    try {
      const { error } = await supabase
        .from('collection_items')
        .insert({
          collection_id: collectionId,
          user_id: user.id,
          name: requestName,
          method: request.method,
          url: request.url,
          headers: request.headers.filter(h => h.enabled && h.key),
          params: request.params.filter(p => p.enabled && p.key),
          body: request.body,
          body_type: request.bodyType
        })
      
      if (error) throw error
      toast.success('Request saved to collection!')
    } catch (error) {
      console.error('Error saving to collection:', error)
      toast.error('Failed to save request')
    }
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

  return (
    <>
      <Helmet>
        <title>Request Builder | EdgeMan</title>
        <meta name="description" content="Build and test API requests" />
      </Helmet>

      <div className="h-full flex flex-col">
        {/* Request Section */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6">
          {/* Environment Selector */}
          <div className="mb-4">
            <EnvironmentSelector />
          </div>
          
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
                type="url"
                value={request.url}
                onChange={(e) => setRequest(prev => ({ ...prev, url: e.target.value }))}
                placeholder="Enter request URL (e.g., https://httpbin.org/get)"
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
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{isLoading ? 'Sending...' : 'Send'}</span>
              </button>
              
              <button
                onClick={handleSaveToCollection}
                disabled={!request.url || !session?.access_token}
                className="btn-ghost px-4 py-2 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Save to Collection"
              >
                <FolderPlus className="w-4 h-4" />
                <span>Save</span>
              </button>
            </div>
          </div>

          {/* Environment Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Environment
            </label>
            <EnvironmentSelector />
          </div>

          {/* Request Tabs */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              {['params', 'headers', 'body', 'auth', 'tests'].map((tab) => (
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
                          placeholder="Value"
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
                          placeholder="Header value"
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
                  
                  {/* Format Button */}
                  {request.bodyType === 'json' && (
                    <button
                      onClick={() => {
                        try {
                          const formatted = JSON.stringify(JSON.parse(request.body), null, 2);
                          setRequest(prev => ({ ...prev, body: formatted }));
                          toast.success('JSON formatted successfully');
                        } catch (error) {
                          toast.error('Invalid JSON');
                        }
                      }}
                      className="btn-ghost text-sm"
                      type="button"
                    >
                      <Code className="w-4 h-4 mr-1" />
                      Format JSON
                    </button>
                  )}
                </div>

                {request.bodyType !== 'none' ? (
                  <div>
                    <textarea
                      value={request.body}
                      onChange={(e) => setRequest(prev => ({ ...prev, body: e.target.value }))}
                      placeholder={request.bodyType === 'json' ? 
                        '{\n  "key": "value"\n}' : 
                        'Enter request body content'
                      }
                      className="w-full h-64 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Content-Type: {request.bodyType === 'json' ? 'application/json' : 'text/plain'}
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                    This request does not have a body.
                  </p>
                )}
              </div>
            )}

            {/* Auth Tab */}
            {activeTab === 'auth' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Authorization</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Authorization Header
                  </label>
                  <input
                    type="text"
                    placeholder="Bearer token, Basic auth, or API key"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    onChange={(e) => {
                      const authValue = e.target.value
                      setRequest(prev => ({
                        ...prev,
                        headers: prev.headers.map(h => 
                          h.key === 'Authorization' ? { ...h, value: authValue } : h
                        ).concat(
                          prev.headers.some(h => h.key === 'Authorization') ? [] : 
                          [{ key: 'Authorization', value: authValue, enabled: true }]
                        )
                      }))
                    }}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Examples: "Bearer your-token", "Basic dXNlcjpwYXNz", "ApiKey your-key"
                  </p>
                </div>
              </div>
            )}

            {/* Tests Tab */}
            {activeTab === 'tests' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Tests & Scripts</h3>
                <p className="text-gray-500 dark:text-gray-400">
                  Test functionality coming soon. For now, check the response manually.
                </p>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Quick Actions</h4>
                  <div className="space-y-2">
                    <button 
                      onClick={handleSaveRequest}
                      className="btn-ghost text-sm flex items-center space-x-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Request</span>
                    </button>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(JSON.stringify(request, null, 2))
                        alert('Request copied to clipboard!')
                      }}
                      className="btn-ghost text-sm flex items-center space-x-2"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Request</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Response Section */}
        <div className="flex-1 bg-gray-50 dark:bg-gray-900 p-6">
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
                    No collections found. Create a collection first.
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
    </>
  )
}

export default RequestBuilderPage
