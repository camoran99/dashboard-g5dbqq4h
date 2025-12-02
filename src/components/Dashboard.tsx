import { useState } from 'react'
import FilterPanel from './FilterPanel'
import DataTable from './DataTable'
import ChartsPanel from './ChartsPanel'
import { fetchTasksData } from '../services/apiService'
import type { TaskData, FilterParams } from '../types/api'
import { BarChart3, Table2 } from 'lucide-react'
import '../styles/Dashboard.css'

type ViewMode = 'table' | 'charts' | 'both'

function Dashboard() {
  const [data, setData] = useState<TaskData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('both')
  const [totalRecords, setTotalRecords] = useState(0)

  const handleSearch = async (filters: FilterParams, page: number = 1, size: number = 10000) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetchTasksData(filters, page, size)
      setData(response.data)
      setTotalRecords(response.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
      setData([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Análisis de Tareas Telconet</h1>
        <p>Consulta y visualiza reportes de tareas en tiempo real</p>
      </header>

      <FilterPanel onSearch={handleSearch} loading={loading} />

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {data.length > 0 && (
        <>
          <div className="view-controls">
            <div className="view-buttons">
              <button
                className={viewMode === 'table' ? 'active' : ''}
                onClick={() => setViewMode('table')}
              >
                <Table2 size={18} />
                Tabla
              </button>
              <button
                className={viewMode === 'charts' ? 'active' : ''}
                onClick={() => setViewMode('charts')}
              >
                <BarChart3 size={18} />
                Gráficas
              </button>
              <button
                className={viewMode === 'both' ? 'active' : ''}
                onClick={() => setViewMode('both')}
              >
                <BarChart3 size={18} />
                <Table2 size={18} />
                Ambos
              </button>
            </div>
            <div className="record-count">
              Total de registros: <strong>{totalRecords}</strong>
            </div>
          </div>

          {(viewMode === 'charts' || viewMode === 'both') && (
            <ChartsPanel data={data} />
          )}

          {(viewMode === 'table' || viewMode === 'both') && (
            <DataTable data={data} />
          )}
        </>
      )}

      {!loading && data.length === 0 && !error && (
        <div className="empty-state">
          <BarChart3 size={64} />
          <h3>Sin datos para mostrar</h3>
          <p>Aplica filtros y realiza una búsqueda para visualizar los datos</p>
        </div>
      )}
    </div>
  )
}

export default Dashboard
