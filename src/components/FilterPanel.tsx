import { useState } from 'react'
import type { FilterParams } from '../types/api'
import { Search, Calendar, X } from 'lucide-react'
import '../styles/FilterPanel.css'

interface FilterPanelProps {
  onSearch: (filters: FilterParams, page?: number, size?: number) => void
  loading: boolean
}

function FilterPanel({ onSearch, loading }: FilterPanelProps) {
  const [filters, setFilters] = useState<FilterParams>({})
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [pageSize, setPageSize] = useState(200)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleInputChange = (field: keyof FilterParams, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value || undefined
    }))
  }

  const handleSearch = () => {
    const searchFilters = { ...filters }

    if (dateFrom && dateTo) {
      const filterObj = [{
        FECHA_CREACION: [
          { ge: dateFrom },
          'and',
          { le: dateTo }
        ]
      }]
      searchFilters.filter = JSON.stringify(filterObj)
    }

    onSearch(searchFilters, 1, pageSize)
  }

  const handleClearFilters = () => {
    setFilters({})
    setDateFrom('')
    setDateTo('')
    setPageSize(200)
  }

  const activeFiltersCount = Object.values(filters).filter(v => v).length + (dateFrom && dateTo ? 1 : 0)

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h2>Filtros de Búsqueda</h2>
        <button
          className="toggle-advanced"
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          {showAdvanced ? 'Ocultar filtros avanzados' : 'Mostrar más filtros'}
        </button>
      </div>

      <div className="filter-grid">
        <div className="filter-field">
          <label>Número de Tarea</label>
          <input
            type="text"
            value={filters.NUMERO_DE_TAREA || ''}
            onChange={(e) => handleInputChange('NUMERO_DE_TAREA', e.target.value)}
            placeholder="Ej: 136833122"
          />
        </div>

        <div className="filter-field">
          <label>Estado</label>
          <select
            value={filters.ESTADO || ''}
            onChange={(e) => handleInputChange('ESTADO', e.target.value)}
          >
            <option value="">Todos</option>
            <option value="Finalizada">Finalizada</option>
            <option value="Asignada">Asignada</option>
            <option value="En Proceso">En Proceso</option>
            <option value="Pendiente">Pendiente</option>
          </select>
        </div>

        <div className="filter-field">
          <label>Cliente</label>
          <input
            type="text"
            value={filters.NOMBRE_CLIENTE || ''}
            onChange={(e) => handleInputChange('NOMBRE_CLIENTE', e.target.value)}
            placeholder="Nombre del cliente"
          />
        </div>

        <div className="filter-field">
          <label>Login del Punto</label>
          <input
            type="text"
            value={filters.PTO_CLIENTE || ''}
            onChange={(e) => handleInputChange('PTO_CLIENTE', e.target.value)}
            placeholder="Ej: en-stdnkcorozoc2"
          />
        </div>

        <div className="filter-field date-field">
          <label>
            <Calendar size={16} />
            Fecha Desde
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
        </div>

        <div className="filter-field date-field">
          <label>
            <Calendar size={16} />
            Fecha Hasta
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>

        {showAdvanced && (
          <>
            <div className="filter-field">
              <label>Nombre del Proceso</label>
              <input
                type="text"
                value={filters.NOMBRE_PROCESO || ''}
                onChange={(e) => handleInputChange('NOMBRE_PROCESO', e.target.value)}
                placeholder="Ej: TAREAS DE OPU"
              />
            </div>

            <div className="filter-field">
              <label>Nombre de Tarea</label>
              <input
                type="text"
                value={filters.NOMBRE_TAREA || ''}
                onChange={(e) => handleInputChange('NOMBRE_TAREA', e.target.value)}
                placeholder="Nombre de la tarea"
              />
            </div>

            <div className="filter-field">
              <label>Empresa Asignada</label>
              <input
                type="text"
                value={filters.EMPRESA_ASIGNADA || ''}
                onChange={(e) => handleInputChange('EMPRESA_ASIGNADA', e.target.value)}
                placeholder="Ej: TELCONET S.A."
              />
            </div>

            <div className="filter-field">
              <label>Departamento/Cuadrilla</label>
              <input
                type="text"
                value={filters.DEPARTAMENTO_CUADRILLA_ASIGNADO || ''}
                onChange={(e) => handleInputChange('DEPARTAMENTO_CUADRILLA_ASIGNADO', e.target.value)}
                placeholder="Departamento asignado"
              />
            </div>

            <div className="filter-field">
              <label>Tipo Asignado</label>
              <select
                value={filters.TIPO_ASIGANDO || ''}
                onChange={(e) => handleInputChange('TIPO_ASIGANDO', e.target.value)}
              >
                <option value="">Todos</option>
                <option value="CUADRILLA">CUADRILLA</option>
                <option value="EMPLEADO">EMPLEADO</option>
              </select>
            </div>

            <div className="filter-field">
              <label>Responsable Asignado</label>
              <input
                type="text"
                value={filters.RESPONSABLE_ASIGNADO || ''}
                onChange={(e) => handleInputChange('RESPONSABLE_ASIGNADO', e.target.value)}
                placeholder="Nombre completo"
              />
            </div>

            <div className="filter-field">
              <label>Actualizado Por</label>
              <input
                type="text"
                value={filters.ACTUALIZADO_POR || ''}
                onChange={(e) => handleInputChange('ACTUALIZADO_POR', e.target.value)}
                placeholder="Nombre completo"
              />
            </div>

            <div className="filter-field">
              <label>Registros por Página</label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
              >
                <option value="50">50</option>
                <option value="100">100</option>
                <option value="200">200</option>
              </select>
            </div>
          </>
        )}
      </div>

      <div className="filter-actions">
        <button
          className="btn-secondary"
          onClick={handleClearFilters}
          disabled={loading || activeFiltersCount === 0}
        >
          <X size={18} />
          Limpiar Filtros
          {activeFiltersCount > 0 && ` (${activeFiltersCount})`}
        </button>
        <button
          className="btn-primary"
          onClick={handleSearch}
          disabled={loading}
        >
          <Search size={18} />
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>
    </div>
  )
}

export default FilterPanel
