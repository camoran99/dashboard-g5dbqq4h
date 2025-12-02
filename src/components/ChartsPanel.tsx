import { useState, useMemo } from 'react'
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts'
import type { TaskData } from '../types/api'
import { Filter, X } from 'lucide-react'
import '../styles/ChartsPanel.css'

interface ChartsPanelProps {
  data: TaskData[]
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

interface ChartFilters {
  estado: string
  empresa: string
  tipoAsignacion: string
  responsable: string
  fechaInicio: string
  fechaFin: string
}

interface ChartVisibility {
  statusChart: boolean
  responsiblesChart: boolean
  dailyChart: boolean
  processChart: boolean
  typeChart: boolean
  companyChart: boolean
}

function ChartsPanel({ data }: ChartsPanelProps) {
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<ChartFilters>({
    estado: '',
    empresa: '',
    tipoAsignacion: '',
    responsable: '',
    fechaInicio: '',
    fechaFin: ''
  })

  const [chartVisibility, setChartVisibility] = useState<ChartVisibility>({
    statusChart: true,
    responsiblesChart: true,
    dailyChart: true,
    processChart: true,
    typeChart: true,
    companyChart: true
  })

  // Obtener valores únicos para los filtros
  const filterOptions = useMemo(() => ({
    estados: Array.from(new Set(data.map(d => d.ESTADO).filter(Boolean))).sort(),
    empresas: Array.from(new Set(data.map(d => d.EMPRESA_ASIGNADA).filter(Boolean))).sort(),
    tipos: Array.from(new Set(data.map(d => d.TIPO_ASIGANDO).filter(Boolean))).sort(),
    responsables: Array.from(new Set(data.map(d => d.RESPONSABLE_ASIGNADO).filter(Boolean))).sort()
  }), [data])

  // Aplicar filtros a los datos
  const filteredData = useMemo(() => {
    return data.filter(task => {
      if (filters.estado && task.ESTADO !== filters.estado) return false
      if (filters.empresa && task.EMPRESA_ASIGNADA !== filters.empresa) return false
      if (filters.tipoAsignacion && task.TIPO_ASIGANDO !== filters.tipoAsignacion) return false
      if (filters.responsable && task.RESPONSABLE_ASIGNADO !== filters.responsable) return false

      if (filters.fechaInicio && task.FECHA_CREACION) {
        const taskDate = task.FECHA_CREACION.split(' ')[0]
        if (taskDate < filters.fechaInicio) return false
      }

      if (filters.fechaFin && task.FECHA_CREACION) {
        const taskDate = task.FECHA_CREACION.split(' ')[0]
        if (taskDate > filters.fechaFin) return false
      }

      return true
    })
  }, [data, filters])

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {}
    filteredData.forEach(task => {
      const status = task.ESTADO || 'Sin Estado'
      counts[status] = (counts[status] || 0) + 1
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [filteredData])

  const processData = useMemo(() => {
    const counts: Record<string, number> = {}
    filteredData.forEach(task => {
      const process = task.NOMBRE_PROCESO || 'Sin Proceso'
      counts[process] = (counts[process] || 0) + 1
    })
    return Object.entries(counts)
      .map(([name, count]) => ({
        name: name.length > 30 ? name.substring(0, 30) + '...' : name,
        fullName: name,
        count
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }, [filteredData])

  const companyData = useMemo(() => {
    const counts: Record<string, number> = {}
    filteredData.forEach(task => {
      const company = task.EMPRESA_ASIGNADA || 'Sin Empresa'
      counts[company] = (counts[company] || 0) + 1
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [filteredData])

  const typeData = useMemo(() => {
    const counts: Record<string, number> = {}
    filteredData.forEach(task => {
      const type = task.TIPO_ASIGANDO || 'Sin Tipo'
      counts[type] = (counts[type] || 0) + 1
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [filteredData])

  const dailyData = useMemo(() => {
    const counts: Record<string, number> = {}
    filteredData.forEach(task => {
      if (task.FECHA_CREACION) {
        const date = task.FECHA_CREACION.split(' ')[0]
        counts[date] = (counts[date] || 0) + 1
      }
    })
    return Object.entries(counts)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30)
  }, [filteredData])

  const topResponsibles = useMemo(() => {
    const counts: Record<string, number> = {}
    filteredData.forEach(task => {
      const responsible = task.RESPONSABLE_ASIGNADO || 'Sin Asignar'
      counts[responsible] = (counts[responsible] || 0) + 1
    })
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15)
  }, [filteredData])

  const clearFilters = () => {
    setFilters({
      estado: '',
      empresa: '',
      tipoAsignacion: '',
      responsable: '',
      fechaInicio: '',
      fechaFin: ''
    })
  }

  const hasActiveFilters = Object.values(filters).some(v => v !== '')

  const toggleChart = (chart: keyof ChartVisibility) => {
    setChartVisibility(prev => ({ ...prev, [chart]: !prev[chart] }))
  }

  return (
    <div className="charts-panel">
      <div className="charts-header">
        <h2>Análisis Visual de Datos</h2>
        <button
          className="btn-filter-toggle"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter size={18} />
          {showFilters ? 'Ocultar Filtros' : 'Mostrar Filtros'}
        </button>
      </div>

      {showFilters && (
        <div className="filters-container">
          <div className="filter-section">
            <h3>Filtros de Datos</h3>
            <div className="filter-grid">
              <div className="filter-group">
                <label>Estado</label>
                <select
                  value={filters.estado}
                  onChange={(e) => setFilters({...filters, estado: e.target.value})}
                >
                  <option value="">Todos</option>
                  {filterOptions.estados.map(estado => (
                    <option key={estado} value={estado}>{estado}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Empresa</label>
                <select
                  value={filters.empresa}
                  onChange={(e) => setFilters({...filters, empresa: e.target.value})}
                >
                  <option value="">Todas</option>
                  {filterOptions.empresas.map(empresa => (
                    <option key={empresa} value={empresa}>{empresa}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Tipo de Asignación</label>
                <select
                  value={filters.tipoAsignacion}
                  onChange={(e) => setFilters({...filters, tipoAsignacion: e.target.value})}
                >
                  <option value="">Todos</option>
                  {filterOptions.tipos.map(tipo => (
                    <option key={tipo} value={tipo}>{tipo}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Responsable</label>
                <select
                  value={filters.responsable}
                  onChange={(e) => setFilters({...filters, responsable: e.target.value})}
                >
                  <option value="">Todos</option>
                  {filterOptions.responsables.map(resp => (
                    <option key={resp} value={resp}>{resp}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Fecha Inicio</label>
                <input
                  type="date"
                  value={filters.fechaInicio}
                  onChange={(e) => setFilters({...filters, fechaInicio: e.target.value})}
                />
              </div>

              <div className="filter-group">
                <label>Fecha Fin</label>
                <input
                  type="date"
                  value={filters.fechaFin}
                  onChange={(e) => setFilters({...filters, fechaFin: e.target.value})}
                />
              </div>
            </div>

            {hasActiveFilters && (
              <button className="btn-clear-filters" onClick={clearFilters}>
                <X size={16} />
                Limpiar Filtros
              </button>
            )}
          </div>

          <div className="chart-selector-section">
            <h3>Seleccionar Gráficas</h3>
            <div className="chart-checkboxes">
              <label>
                <input
                  type="checkbox"
                  checked={chartVisibility.statusChart}
                  onChange={() => toggleChart('statusChart')}
                />
                Tareas por Estado
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={chartVisibility.responsiblesChart}
                  onChange={() => toggleChart('responsiblesChart')}
                />
                Top Responsables
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={chartVisibility.dailyChart}
                  onChange={() => toggleChart('dailyChart')}
                />
                Tareas por Día
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={chartVisibility.processChart}
                  onChange={() => toggleChart('processChart')}
                />
                Top Procesos
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={chartVisibility.typeChart}
                  onChange={() => toggleChart('typeChart')}
                />
                Por Tipo de Asignación
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={chartVisibility.companyChart}
                  onChange={() => toggleChart('companyChart')}
                />
                Tareas por Empresa
              </label>
            </div>
          </div>
        </div>
      )}

      <div className="data-count-badge">
        Mostrando {filteredData.length} de {data.length} registros
      </div>

      <div className="charts-grid">
        {chartVisibility.statusChart && (
          <div className="chart-card">
            <h3>Tareas por Estado</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {statusData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {chartVisibility.responsiblesChart && (
          <div className="chart-card">
            <h3>Top 15 Responsables</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={topResponsibles} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={180}
                  tick={{ fontSize: 10 }}
                />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {chartVisibility.dailyChart && (
          <div className="chart-card wide">
            <h3>Tareas Creadas por Día (Últimos 30 días)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  tick={{ fontSize: 11 }}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {chartVisibility.processChart && (
          <div className="chart-card">
            <h3>Top 10 Procesos</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={processData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={120}
                  tick={{ fontSize: 10 }}
                />
                <YAxis />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="custom-tooltip">
                          <p className="label">{payload[0].payload.fullName}</p>
                          <p className="value">Cantidad: {payload[0].value}</p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar dataKey="count" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {chartVisibility.typeChart && (
          <div className="chart-card">
            <h3>Tareas por Tipo de Asignación</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={typeData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {typeData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {chartVisibility.companyChart && (
          <div className="chart-card">
            <h3>Tareas por Empresa</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={companyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  tick={{ fontSize: 11 }}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="stats-summary">
        <div className="stat-card">
          <h4>Total de Tareas</h4>
          <p className="stat-value">{filteredData.length}</p>
        </div>
        <div className="stat-card">
          <h4>Procesos Únicos</h4>
          <p className="stat-value">{new Set(filteredData.map(d => d.NOMBRE_PROCESO)).size}</p>
        </div>
        <div className="stat-card">
          <h4>Responsables</h4>
          <p className="stat-value">{new Set(filteredData.map(d => d.RESPONSABLE_ASIGNADO)).size}</p>
        </div>
        <div className="stat-card">
          <h4>Clientes</h4>
          <p className="stat-value">{new Set(filteredData.map(d => d.NOMBRE_CLIENTE)).size}</p>
        </div>
      </div>
    </div>
  )
}

export default ChartsPanel
