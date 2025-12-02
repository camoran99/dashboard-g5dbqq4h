import { useMemo } from 'react'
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
import '../styles/ChartsPanel.css'

interface ChartsPanelProps {
  data: TaskData[]
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

function ChartsPanel({ data }: ChartsPanelProps) {
  const statusData = useMemo(() => {
    const counts: Record<string, number> = {}
    data.forEach(task => {
      const status = task.ESTADO || 'Sin Estado'
      counts[status] = (counts[status] || 0) + 1
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [data])

  const processData = useMemo(() => {
    const counts: Record<string, number> = {}
    data.forEach(task => {
      const process = task.NOMBRE_PROCESO || 'Sin Proceso'
      counts[process] = (counts[process] || 0) + 1
    })
    return Object.entries(counts)
      .map(([name, count]) => ({ name: name.substring(0, 30) + '...', count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)
  }, [data])

  const companyData = useMemo(() => {
    const counts: Record<string, number> = {}
    data.forEach(task => {
      const company = task.EMPRESA_ASIGNADA || 'Sin Empresa'
      counts[company] = (counts[company] || 0) + 1
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [data])

  const typeData = useMemo(() => {
    const counts: Record<string, number> = {}
    data.forEach(task => {
      const type = task.TIPO_ASIGANDO || 'Sin Tipo'
      counts[type] = (counts[type] || 0) + 1
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [data])

  const dailyData = useMemo(() => {
    const counts: Record<string, number> = {}
    data.forEach(task => {
      if (task.FECHA_CREACION) {
        const date = task.FECHA_CREACION.split(' ')[0]
        counts[date] = (counts[date] || 0) + 1
      }
    })
    return Object.entries(counts)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30)
  }, [data])

  const topResponsibles = useMemo(() => {
    const counts: Record<string, number> = {}
    data.forEach(task => {
      const responsible = task.RESPONSABLE_ASIGNADO || 'Sin Asignar'
      counts[responsible] = (counts[responsible] || 0) + 1
    })
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }, [data])

  return (
    <div className="charts-panel">
      <h2>Análisis Visual de Datos</h2>

      <div className="charts-grid">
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

        <div className="chart-card">
          <h3>Top 10 Responsables</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topResponsibles} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis
                dataKey="name"
                type="category"
                width={150}
                tick={{ fontSize: 11 }}
              />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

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

        <div className="chart-card">
          <h3>Top 8 Procesos</h3>
          <ResponsiveContainer width="100%" height={300}>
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
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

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
      </div>

      <div className="stats-summary">
        <div className="stat-card">
          <h4>Total de Tareas</h4>
          <p className="stat-value">{data.length}</p>
        </div>
        <div className="stat-card">
          <h4>Procesos Únicos</h4>
          <p className="stat-value">{new Set(data.map(d => d.NOMBRE_PROCESO)).size}</p>
        </div>
        <div className="stat-card">
          <h4>Responsables</h4>
          <p className="stat-value">{new Set(data.map(d => d.RESPONSABLE_ASIGNADO)).size}</p>
        </div>
        <div className="stat-card">
          <h4>Clientes</h4>
          <p className="stat-value">{new Set(data.map(d => d.NOMBRE_CLIENTE)).size}</p>
        </div>
      </div>
    </div>
  )
}

export default ChartsPanel
