// Debug utility for localStorage operations
export const debugLocalStorage = {
  // Check all EdgeMan related localStorage keys
  checkAll: () => {
    console.log('=== EdgeMan localStorage Debug ===')
    const keys = [
      'edgeman_collections',
      'edgeman_environments', 
      'edgeman_active_environment',
      'edgeman_request_history',
      'edgeman_preferences',
      'edgeman_profile',
      'token'
    ]
    
    keys.forEach(key => {
      const value = localStorage.getItem(key)
      console.log(`${key}:`, value ? JSON.parse(value) : 'null')
    })
    console.log('=== End Debug ===')
  },

  // Clear all EdgeMan data
  clearAll: () => {
    const keys = Object.keys(localStorage).filter(key => key.startsWith('edgeman_'))
    keys.forEach(key => localStorage.removeItem(key))
    console.log('Cleared keys:', keys)
  },

  // Add sample data for testing
  addSampleData: () => {
    // Sample collections
    const sampleCollections = [
      {
        id: Date.now(),
        name: 'Sample Collection',
        description: 'A test collection',
        requestCount: 0,
        lastModified: new Date().toISOString().split('T')[0],
        color: 'bg-blue-500',
        createdAt: new Date().toISOString()
      }
    ]
    
    // Sample environments
    const sampleEnvironments = [
      {
        id: Date.now().toString(),
        name: 'Development',
        description: 'Development environment',
        variables: {
          'API_URL': 'http://localhost:3001',
          'API_KEY': 'dev-key-123'
        },
        lastModified: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
      }
    ]
    
    localStorage.setItem('edgeman_collections', JSON.stringify(sampleCollections))
    localStorage.setItem('edgeman_environments', JSON.stringify(sampleEnvironments))
    localStorage.setItem('edgeman_active_environment', sampleEnvironments[0].id)
    
    console.log('Added sample data')
  }
}

// Make it available globally for debugging
if (typeof window !== 'undefined') {
  window.debugLocalStorage = debugLocalStorage
}
