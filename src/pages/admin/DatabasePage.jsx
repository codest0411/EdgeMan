import { useState, useEffect } from 'react'
import { Database, Download, Upload, Trash2, RefreshCw, AlertTriangle, CheckCircle, Copy, Eye } from 'lucide-react'
import { Helmet } from 'react-helmet-async'

const DatabasePage = () => {
  const [dbStats, setDbStats] = useState({})
  const [tables, setTables] = useState([])
  const [selectedTable, setSelectedTable] = useState(null)
  const [tableData, setTableData] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Calculate database statistics from localStorage
    const collections = JSON.parse(localStorage.getItem('edgeman_collections') || '[]')
    const environments = JSON.parse(localStorage.getItem('edgeman_environments') || '[]')
    const monitors = JSON.parse(localStorage.getItem('edgeman_monitors') || '[]')
    const history = JSON.parse(localStorage.getItem('edgeman_request_history') || '[]')
    
    // Calculate storage sizes (approximate)
    const collectionsSize = JSON.stringify(collections).length
    const environmentsSize = JSON.stringify(environments).length
    const monitorsSize = JSON.stringify(monitors).length
    const historySize = JSON.stringify(history).length
    const totalSize = collectionsSize + environmentsSize + monitorsSize + historySize

    setDbStats({
      totalRecords: collections.length + environments.length + monitors.length + history.length,
      totalSize: Math.round(totalSize / 1024), // KB
      collections: collections.length,
      environments: environments.length,
      monitors: monitors.length,
      history: history.length,
      lastBackup: localStorage.getItem('edgeman_last_backup') || 'Never',
      status: 'healthy'
    })

    // Mock database tables
    setTables([
      { name: 'collections', records: collections.length, size: Math.round(collectionsSize / 1024), status: 'healthy' },
      { name: 'environments', records: environments.length, size: Math.round(environmentsSize / 1024), status: 'healthy' },
      { name: 'monitors', records: monitors.length, size: Math.round(monitorsSize / 1024), status: 'healthy' },
      { name: 'request_history', records: history.length, size: Math.round(historySize / 1024), status: 'healthy' },
      { name: 'users', records: 1, size: 1, status: 'healthy' },
      { name: 'sessions', records: 1, size: 1, status: 'healthy' }
    ])
  }, [])

  const handleBackup = () => {
    setIsLoading(true)
    
    // Create backup data
    const backupData = {
      timestamp: new Date().toISOString(),
      collections: JSON.parse(localStorage.getItem('edgeman_collections') || '[]'),
      environments: JSON.parse(localStorage.getItem('edgeman_environments') || '[]'),
      monitors: JSON.parse(localStorage.getItem('edgeman_monitors') || '[]'),
      history: JSON.parse(localStorage.getItem('edgeman_request_history') || '[]')
    }
    
    // Download backup file
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `edgeman-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    
    // Update last backup time
    localStorage.setItem('edgeman_last_backup', new Date().toISOString())
    
    setTimeout(() => {
      setIsLoading(false)
      alert('Database backup completed successfully!')
    }, 2000)
  }

  const handleRestore = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const backupData = JSON.parse(e.target.result)
            
            if (window.confirm('This will overwrite all existing data. Are you sure?')) {
              localStorage.setItem('edgeman_collections', JSON.stringify(backupData.collections || []))
              localStorage.setItem('edgeman_environments', JSON.stringify(backupData.environments || []))
              localStorage.setItem('edgeman_monitors', JSON.stringify(backupData.monitors || []))
              localStorage.setItem('edgeman_request_history', JSON.stringify(backupData.history || []))
              
              alert('Database restored successfully!')
              window.location.reload()
            }
          } catch (error) {
            alert('Invalid backup file format')
          }
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

  const handleClearTable = (tableName) => {
    if (window.confirm(`Are you sure you want to clear all data from ${tableName}? This action cannot be undone.`)) {
      const storageKey = `edgeman_${tableName}`
      localStorage.setItem(storageKey, JSON.stringify([]))
      alert(`${tableName} cleared successfully!`)
      window.location.reload()
    }
  }

  const handleViewTable = (table) => {
    setSelectedTable(table)
    
    // Load table data
    let data = []
    switch (table.name) {
      case 'collections':
        data = JSON.parse(localStorage.getItem('edgeman_collections') || '[]')
        break
      case 'environments':
        data = JSON.parse(localStorage.getItem('edgeman_environments') || '[]')
        break
      case 'monitors':
        data = JSON.parse(localStorage.getItem('edgeman_monitors') || '[]')
        break
      case 'request_history':
        data = JSON.parse(localStorage.getItem('edgeman_request_history') || '[]')
        break
      default:
        data = []
    }
    setTableData(data.slice(0, 10)) // Show first 10 records
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600 dark:text-green-400'
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400'
      case 'error':
        return 'text-red-600 dark:text-red-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-red-500" />
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded-full" />
    }
  }

  return (
    <>
      <Helmet>
        <title>Database Management | Admin Panel</title>
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
              <Database className="w-6 h-6 mr-2 text-red-600" />
              Database Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400">Monitor and manage system database</p>
          </div>
          <div className="flex space-x-3 mt-4 sm:mt-0">
            <button 
              onClick={handleRestore}
              className="btn-ghost text-sm"
            >
              <Upload className="w-4 h-4 mr-2" />
              Restore
            </button>
            <button 
              onClick={handleBackup}
              disabled={isLoading}
              className="btn-primary text-sm disabled:opacity-50"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Backup
            </button>
          </div>
        </div>

        {/* Database Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Total Records</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{dbStats.totalRecords}</p>
              </div>
              <Database className="w-6 h-6 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Database Size</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{dbStats.totalSize} KB</p>
              </div>
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Tables</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{tables.length}</p>
              </div>
              <Database className="w-6 h-6 text-purple-500" />
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Status</p>
                <p className="text-lg font-bold text-green-600 dark:text-green-400">Healthy</p>
              </div>
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
          </div>
        </div>

        {/* Tables List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Database Tables</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Table Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Records
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Size (KB)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {tables.map((table) => (
                  <tr key={table.name} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Database className="w-4 h-4 text-gray-400 mr-2" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {table.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {table.records.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {table.size}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(table.status)}
                        <span className={`ml-2 text-sm font-medium ${getStatusColor(table.status)}`}>
                          {table.status.charAt(0).toUpperCase() + table.status.slice(1)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleViewTable(table)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          title="View table data"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleClearTable(table.name)}
                          className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                          title="Clear table"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table Data Viewer */}
        {selectedTable && (
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Table: {selectedTable.name} (First 10 records)
              </h2>
              <button
                onClick={() => setSelectedTable(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                ×
              </button>
            </div>
            <div className="p-6">
              {tableData.length > 0 ? (
                <div className="overflow-x-auto">
                  <pre className="text-xs bg-gray-100 dark:bg-gray-900 p-4 rounded-lg overflow-auto max-h-96">
                    {JSON.stringify(tableData, null, 2)}
                  </pre>
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  No data found in this table
                </p>
              )}
            </div>
          </div>
        )}

        {/* SQL Query Interface */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">SQL Query Interface</h2>
          <div className="space-y-4">
            <textarea
              placeholder="Enter SQL query here... (Note: This is a demo interface)"
              className="w-full h-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm"
              defaultValue="SELECT * FROM collections LIMIT 10;"
            />
            <div className="flex justify-between">
              <div className="flex space-x-2">
                <button 
                  onClick={() => alert('Query executed (demo mode)')}
                  className="btn-primary text-sm"
                >
                  Execute Query
                </button>
                <button className="btn-ghost text-sm">
                  Clear
                </button>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Demo mode - queries are not actually executed
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default DatabasePage
