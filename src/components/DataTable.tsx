import { useState, useMemo } from 'react'
import type { TaskData } from '../types/api'
import { ChevronDown, ChevronUp, Download } from 'lucide-react'
import '../styles/DataTable.css'

interface DataTableProps {
  data: TaskData[]
}

type SortField = keyof TaskData
type SortOrder = 'asc' | 'desc'

function DataTable({ data }: DataTableProps) {
  const [sortField, setSortField] = useState<SortField | null>(null)
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const rowsPerPage = 10

  const sortedData = useMemo(() => {
    if (!sortField) return data

    return [...data].sort((a, b) => {
      const aVal = a[sortField]
      const bVal = b[sortField]

      if (aVal === null) return 1
      if (bVal === null) return -1

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1
      return 0
    })
  }, [data, sortField, sortOrder])

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage
    return sortedData.slice(start, start + rowsPerPage)
  }, [sortedData, currentPage])

  const totalPages = Math.ceil(sortedData.length / rowsPerPage)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortOrder('asc')
    }
    setCurrentPage(1)
  }

  const exportToCSV = () => {
    const headers = Object.keys(data[0]).join(',')
    const rows = data.map(row =>
      Object.values(row).map(val =>
        `"${String(val || '').replace(/"/g, '""')}"`
      ).join(',')
    )
    const csv = [headers, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tareas_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null
    return sortOrder === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />
  }

  return (
    <div className="data-table-container">
      <div className="table-header">
        <h2>Datos de Tareas</h2>
        <button className="btn-export" onClick={exportToCSV}>
          <Download size={18} />
          Exportar CSV
        </button>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('NUMERO_DE_TAREA')}>
                Número Tarea <SortIcon field="NUMERO_DE_TAREA" />
              </th>
              <th onClick={() => handleSort('ESTADO')}>
                Estado <SortIcon field="ESTADO" />
              </th>
              <th onClick={() => handleSort('NOMBRE_PROCESO')}>
                Proceso <SortIcon field="NOMBRE_PROCESO" />
              </th>
              <th onClick={() => handleSort('NOMBRE_TAREA')}>
                Tarea <SortIcon field="NOMBRE_TAREA" />
              </th>
              <th onClick={() => handleSort('NOMBRE_CLIENTE')}>
                Cliente <SortIcon field="NOMBRE_CLIENTE" />
              </th>
              <th onClick={() => handleSort('PTO_CLIENTE')}>
                Punto <SortIcon field="PTO_CLIENTE" />
              </th>
              <th onClick={() => handleSort('RESPONSABLE_ASIGNADO')}>
                Responsable <SortIcon field="RESPONSABLE_ASIGNADO" />
              </th>
              <th onClick={() => handleSort('FECHA_CREACION')}>
                Fecha Creación <SortIcon field="FECHA_CREACION" />
              </th>
              <th onClick={() => handleSort('FECHA_EJECUCION')}>
                Fecha Ejecución <SortIcon field="FECHA_EJECUCION" />
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, idx) => (
              <tr key={idx}>
                <td>{row.NUMERO_DE_TAREA}</td>
                <td>
                  <span className={`status-badge status-${row.ESTADO?.toLowerCase().replace(/\s/g, '-')}`}>
                    {row.ESTADO}
                  </span>
                </td>
                <td className="truncate">{row.NOMBRE_PROCESO}</td>
                <td className="truncate">{row.NOMBRE_TAREA}</td>
                <td className="truncate">{row.NOMBRE_CLIENTE}</td>
                <td>{row.PTO_CLIENTE}</td>
                <td className="truncate">{row.RESPONSABLE_ASIGNADO}</td>
                <td>{row.FECHA_CREACION}</td>
                <td>{row.FECHA_EJECUCION}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Anterior
          </button>
          <span>
            Página {currentPage} de {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  )
}

export default DataTable
