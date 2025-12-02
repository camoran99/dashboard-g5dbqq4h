export interface TaskData {
  NUMERO_DE_TAREA: number
  NUMERO_TAREA_PADRE: number | null
  NOMBRE_PROCESO: string
  NOMBRE_TAREA: string
  NUMERO_CASO: string | null
  NOMBRE_CLIENTE: string
  PTO_CLIENTE: string
  EMPRESA_ASIGNADA: string
  DEPARTAMENTO_CUADRILLA_ASIGNADO: string
  TIPO_ASIGANDO: string
  OBSERVACION: string
  RESPONSABLE_ASIGNADO: string
  FECHA_CREACION: string
  FECHA_EJECUCION: string
  ACTUALIZADO_POR: string
  ESTADO: string
}

export interface ApiResponse {
  total: number
  page: number
  size: number
  data: TaskData[]
}

export interface FilterParams {
  NUMERO_DE_TAREA?: string
  NOMBRE_PROCESO?: string
  NOMBRE_TAREA?: string
  NOMBRE_CLIENTE?: string
  PTO_CLIENTE?: string
  EMPRESA_ASIGNADA?: string
  DEPARTAMENTO_CUADRILLA_ASIGNADO?: string
  TIPO_ASIGANDO?: string
  RESPONSABLE_ASIGNADO?: string
  ACTUALIZADO_POR?: string
  ESTADO?: string
  filter?: string
}
